import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import type { AstroCookies } from 'astro';
import { db } from './db';

const permitted = ['joaquinrivtir@gmail.com', 'jpablosanval@gmail.com'];

export async function listAdminUsers() {
    const sql = db();
    return sql<{ name: string | null; email: string; is_active: boolean; activated: boolean; last_login: Date | null }[]>`select name, email, is_active, password_hash is not null as activated, last_login
        from admin_users where lower(email) in ${sql(permitted)} order by name`;
}
const cookieName = 'reviseo_admin_session';
const sessionSeconds = 7 * 24 * 60 * 60;
const dummySalt = Buffer.alloc(16);
const dummyHash = Buffer.alloc(64);
const parameters = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

export type AuthUser = { id: string; email: string; name: string; role: string };
export type AuthSession = { user: AuthUser; token: string };

export const digest = (value: string) => createHash('sha256').update(value, 'utf8').digest('hex');
export const normalizedEmail = (email: unknown) => typeof email === 'string' ? email.trim().toLowerCase() : '';
export const validateEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 255;
const tokenPattern = /^[a-f0-9]{64}$/;

function userFrom(row: { id: number; email: string; role: string; name: string }): AuthUser {
    return { id: String(row.id), email: row.email, role: row.role, name: row.name };
}

async function hashPassword(password: string, salt: Buffer) {
    return new Promise<Buffer>((resolve, reject) => {
        scrypt(password, salt, 64, parameters, (error, key) => {
            if (error) reject(error);
            else resolve(key);
        });
    });
}

async function newSession(user: AuthUser) {
    const token = randomBytes(32).toString('hex');
    await db().begin(async sql => {
        await sql`delete from admin_sessions where expires_at <= now()`;
        await sql`insert into admin_sessions (token_hash, user_id, expires_at)
            values (${digest(token)}, ${user.id}::integer, now() + interval '7 days')`;
        await sql`update admin_users set last_login = now() where id = ${user.id}::integer`;
    });
    return { user, token };
}

export async function authLimit(email: string, address: string, mode: 'login' | 'activate') {
    const sql = db();
    const accountKey = digest(mode + ':email:' + (permitted.includes(email) ? email : 'unknown'));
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
    const [row] = await db()`select id, name, email, role, password_hash
        from admin_users where lower(email) = ${email} and is_active is true`;
    const storedHash: string = typeof row?.password_hash === 'string' ? row.password_hash : '';
    const validHash = /^[a-f0-9]{32}:[a-f0-9]{128}$/.test(storedHash);
    const [salt, expected] = validHash ? storedHash.split(':').map(value => Buffer.from(value, 'hex')) : [dummySalt, dummyHash];
    const actual = await hashPassword(password, salt);
    const verified = timingSafeEqual(actual, expected);
    if (!verified || !validHash || !permitted.includes(email)) return null;
    return newSession(userFrom(row as never));
}

export async function activate(email: string, code: string, password: string): Promise<AuthSession | null> {
    if (!permitted.includes(email) || !/^[a-zA-Z0-9_-]{32,100}$/.test(code)) return null;
    const salt = randomBytes(16);
    const hash = await hashPassword(password, salt);
    const passwordHash = salt.toString('hex') + ':' + hash.toString('hex');
    const [row] = await db()`update admin_users set password_hash = ${passwordHash}, activation_hash = null, activation_expires_at = null
        where lower(email) = ${email} and is_active is true and password_hash is null
            and activation_hash = ${digest(code)} and activation_expires_at > now()
        returning id, email, name, role`;
    return row ? newSession(userFrom(row as never)) : null;
}

export async function getSession(cookies: AstroCookies): Promise<AuthSession | null> {
    const token = cookies.get(cookieName)?.value;
    if (!token || !tokenPattern.test(token)) return null;
    const [row] = await db()`select u.id, u.email, u.name, u.role from admin_sessions s
        join admin_users u on u.id = s.user_id where s.token_hash = ${digest(token)}
            and s.expires_at > now() and u.is_active is true`;
    return row && permitted.includes(row.email) ? { user: userFrom(row as never), token } : null;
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
