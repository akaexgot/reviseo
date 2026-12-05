import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import type { AstroCookies } from 'astro';
import type { TransactionSql } from 'postgres';
import { db } from './db';
import { isRole, type Role } from './roles';

const cookieName = 'reviseo_admin_session';
const sessionSeconds = 7 * 24 * 60 * 60;
const dummySalt = Buffer.alloc(16);
const dummyHash = Buffer.alloc(64);
const parameters = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

export type AuthUser = { id: number; email: string; name: string; role: Role };
export type AuthSession = { user: AuthUser; token: string };
type UserRow = { id: number; email: string; name: string | null; role: string };

export const digest = (value: string) => createHash('sha256').update(value, 'utf8').digest('hex');
export const normalizedEmail = (email: unknown) => typeof email === 'string' ? email.trim().toLowerCase() : '';
export const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 255;
const tokenPattern = /^[a-f0-9]{64}$/;

function userFrom(row?: UserRow): AuthUser | null {
    if (!row || !isRole(row.role)) return null;
    return { id: row.id, email: row.email, role: row.role, name: row.name || row.email };
}

async function hashPassword(password: string, salt: Buffer) {
    return new Promise<Buffer>((resolve, reject) => {
        scrypt(password, salt, 64, parameters, (error, key) => {
            if (error) reject(error);
            else resolve(key);
        });
    });
}

async function newSession(sql: TransactionSql, user: AuthUser): Promise<AuthSession> {
    const token = randomBytes(32).toString('hex');
    await sql`delete from admin_sessions where user_id = ${user.id} and expires_at <= now()`;
    await sql`insert into admin_sessions (token_hash, user_id, expires_at)
        values (${digest(token)}, ${user.id}, now() + interval '7 days')`;
    await sql`update admin_users set last_login = now() where id = ${user.id}`;
    return { user, token };
}

export async function authLimit(email: string, address: string, mode: 'login' | 'activate') {
    const sql = db();
    const [account] = await sql`select id from admin_users where lower(email) = ${email} and is_active is true`;
    const accountKey = digest(account ? mode + ':account:' + account.id : mode + ':unknown:' + address);
    const addressKey = digest(mode + ':address:' + address);
    const rows = await sql`insert into admin_auth_limits (rate_key, attempts, starts_at)
        values (${accountKey}, 1, now()), (${addressKey}, 1, now())
        on conflict (rate_key) do update set
            attempts = case when admin_auth_limits.starts_at < now() - interval '15 minutes' then 1
                else admin_auth_limits.attempts + 1 end,
            starts_at = case when admin_auth_limits.starts_at < now() - interval '15 minutes' then now()
                else admin_auth_limits.starts_at end
        returning rate_key, attempts`;
    return rows.every(row => row.attempts <= (row.rate_key === accountKey ? 8 : 35));
}

export async function login(email: string, password: string): Promise<AuthSession | null> {
    const sql = db();
    const [row] = await sql`select id, password_hash
        from admin_users where lower(email) = ${email} and is_active is true`;
    const storedHash: string = typeof row?.password_hash === 'string' ? row.password_hash : '';
    const validHash = /^[a-f0-9]{32}:[a-f0-9]{128}$/.test(storedHash);
    const [salt, expected] = validHash ? storedHash.split(':').map(value => Buffer.from(value, 'hex')) : [dummySalt, dummyHash];
    const actual = await hashPassword(password, salt);
    const verified = timingSafeEqual(actual, expected);
    if (!verified || !validHash) return null;
    return sql.begin(async tx => {
        const [current] = await tx<UserRow[]>`select id, name, email, role from admin_users
            where id = ${row.id} and password_hash = ${storedHash} and is_active is true for update`;
        const user = userFrom(current);
        return user ? newSession(tx, user) : null;
    });
}

export async function activate(email: string, code: string, password: string): Promise<AuthSession | null> {
    if (!/^[a-zA-Z0-9_-]{32,100}$/.test(code)) return null;
    const salt = randomBytes(16);
    const hash = await hashPassword(password, salt);
    const passwordHash = salt.toString('hex') + ':' + hash.toString('hex');
    return db().begin(async tx => {
        const [row] = await tx<UserRow[]>`update admin_users
            set password_hash = ${passwordHash}, activation_hash = null, activation_expires_at = null, revision = revision + 1
            where lower(email) = ${email} and is_active is true
                and activation_hash = ${digest(code)} and activation_expires_at > now()
            returning id, email, name, role`;
        const user = userFrom(row);
        if (!user) return null;
        await tx`delete from admin_sessions where user_id = ${user.id}`;
        return newSession(tx, user);
    });
}

export async function getSession(cookies: AstroCookies): Promise<AuthSession | null> {
    const token = cookies.get(cookieName)?.value;
    if (!token || !tokenPattern.test(token)) return null;
    const [row] = await db()<UserRow[]>`select u.id, u.email, u.name, u.role from admin_sessions s
        join admin_users u on u.id = s.user_id where s.token_hash = ${digest(token)}
            and s.expires_at > now() and u.is_active is true`;
    const user = userFrom(row);
    return user ? { user, token } : null;
}

export async function logout(cookies: AstroCookies) {
    const token = cookies.get(cookieName)?.value;
    cookies.delete(cookieName, { path: '/' });
    if (token && tokenPattern.test(token)) {
        await db()`delete from admin_sessions where token_hash = ${digest(token)}`;
    }
}

export function setAuthCookies(cookies: AstroCookies, session: AuthSession, secure: boolean) {
    cookies.set(cookieName, session.token, {
        path: '/', httpOnly: true, secure, sameSite: 'lax', maxAge: sessionSeconds,
    });
}

export const passwordLength = (password: unknown): password is string =>
    typeof password === 'string' && password.length >= 12 && Buffer.byteLength(password) <= 128;
