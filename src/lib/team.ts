import { randomBytes } from 'node:crypto';
import { digest, normalizedEmail, validateEmail, type AuthSession } from './auth';
import { db } from './db';
import { canManageAccount, canManageTeam, isRole, roles, type Role } from './roles';

type Account = {
    id: number;
    name: string | null;
    email: string;
    role: Role;
    is_active: boolean;
    activated: boolean;
    activation_expires_at: Date | null;
    last_login: Date | null;
    revision: number;
};

export class TeamError extends Error {
    constructor(message: string, public readonly status = 400) {
        super(message);
    }
}

export async function listTeam() {
    const sql = db();
    const [users, events] = await Promise.all([
        sql<Account[]>`select id, name, email, role, is_active, activation_expires_at, last_login, revision,
            password_hash is not null as activated
            from admin_users order by (role = 'owner') desc, is_active desc, coalesce(name, email)`,
        sql<{ id: string; created_at: Date; actor: string; email: string; description: string }[]>`
            select event.id, event.created_at, coalesce(actor.name, actor.email) as actor, target.email, event.description
            from admin_user_events event
            join admin_users actor on actor.id = event.actor_id
            join admin_users target on target.id = event.user_id
            order by event.id desc limit 10`,
    ]);
    return { users, events };
}

function nameFor(value: unknown) {
    if (typeof value !== 'string' || value.length > 200 || !value.trim() || value.includes('\0')) {
        throw new TeamError('Escribe un nombre de hasta 200 caracteres.');
    }
    return value.trim();
}

function numberFor(value: unknown) {
    if (typeof value !== 'number' && (typeof value !== 'string' || !/^\d+$/.test(value))) {
        throw new TeamError('Revisa la cuenta seleccionada.');
    }
    const number = Number(value);
    if (!Number.isSafeInteger(number) || number < 1 || number > 2_147_483_647) {
        throw new TeamError('Revisa la cuenta seleccionada.');
    }
    return number;
}

function roleFor(value: unknown, actor: Role) {
    if (!isRole(value) || !canManageAccount(actor, value)) throw new TeamError('No puedes asignar ese rol.', 403);
    return value;
}

export async function changeTeam(session: AuthSession, data: Record<string, unknown>) {
    const action = data.action;
    if (action !== 'invite' && action !== 'save' && action !== 'issue-code' && action !== 'revoke-sessions') {
        throw new TeamError('Acción de usuario inválida.');
    }

    return db().begin(async sql => {
        await sql`select pg_advisory_xact_lock(480512053)`;
        const [actor] = await sql<{ id: number; role: Role }[]>`select u.id, u.role from admin_users u
            join admin_sessions s on s.user_id = u.id
            where u.id = ${session.user.id} and u.is_active and s.token_hash = ${digest(session.token)}
                and s.expires_at > now() for update of u`;
        if (!actor || !canManageTeam(actor.role)) throw new TeamError('Solo puedes gestionar cuentas con permisos de administración.', 403);

        const record = (userId: number, description: string) => sql`insert into admin_user_events (actor_id, user_id, description)
            values (${actor.id}, ${userId}, ${description})`;
        const issueCode = async (target: { id: number; email: string }) => {
            const code = randomBytes(32).toString('base64url');
            await sql`update admin_users set activation_hash = ${digest(code)},
                activation_expires_at = now() + interval '48 hours', revision = revision + 1 where id = ${target.id}`;
            return { code, email: target.email };
        };
        const revokeSessions = (id: number) => sql`delete from admin_sessions where user_id = ${id}`;

        if (action === 'invite') {
            const email = normalizedEmail(data.email);
            if (!validateEmail(email) || email.includes('\0')) throw new TeamError('Escribe una dirección de correo válida.');
            const name = nameFor(data.name);
            const role = roleFor(data.role, actor.role);
            const [user] = await sql<{ id: number; email: string }[]>`insert into admin_users (name, email, role)
                values (${name}, ${email}, ${role}) on conflict ((lower(email))) do nothing returning id, email`;
            if (!user) throw new TeamError('Ya existe una cuenta con ese correo.', 409);
            const invitation = await issueCode(user);
            await record(user.id, 'Invitación creada · ' + roles[role].name);
            return invitation;
        }

        const id = numberFor(data.id);
        const revision = numberFor(data.revision);
        const [target] = await sql<Account[]>`select id, email, name, role, is_active, revision, password_hash is not null as activated
            from admin_users where id = ${id} for update`;
        if (!target) throw new TeamError('No se encontró la cuenta.', 404);
        if (target.id === actor.id || !canManageAccount(actor.role, target.role)) {
            throw new TeamError('Esta cuenta está protegida para tu rol.', 403);
        }
        if (target.revision !== revision) throw new TeamError('La cuenta cambió. Recarga la página para continuar.', 409);

        if (action === 'issue-code') {
            if (!target.is_active) throw new TeamError('Activa la cuenta antes de generar un código.', 409);
            const invitation = await issueCode(target);
            await record(id, target.activated ? 'Código de recuperación generado' : 'Invitación renovada');
            return invitation;
        }
        if (action === 'revoke-sessions') {
            await revokeSessions(id);
            await record(id, 'Sesiones cerradas');
            return {};
        }

        const name = nameFor(data.name);
        const role = roleFor(data.role, actor.role);
        const active = data.active;
        if (typeof active !== 'boolean') throw new TeamError('Selecciona el estado de la cuenta.');
        const roleChanged = role !== target.role;
        const activeChanged = active !== target.is_active;
        const removePassword = roleChanged && role === 'admin';
        const clearCode = roleChanged || activeChanged;
        if (name === target.name && !roleChanged && !activeChanged) return {};

        await sql`update admin_users set name = ${name}, role = ${role}, is_active = ${active}, revision = revision + 1,
            activation_hash = case when ${clearCode} then null else activation_hash end,
            activation_expires_at = case when ${clearCode} then null else activation_expires_at end,
            password_hash = case when ${removePassword} then null else password_hash end
            where id = ${id}`;
        if (clearCode) await revokeSessions(id);
        const changes = [
            ...(name !== target.name ? ['Nombre actualizado'] : []),
            ...(roleChanged ? ['Rol cambiado a ' + roles[role].name] : []),
            ...(activeChanged ? [active ? 'Cuenta habilitada' : 'Cuenta deshabilitada'] : []),
        ];
        await record(id, changes.join(' · '));
        if (removePassword && active) return issueCode(target);
        return {};
    });
}
