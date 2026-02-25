import { supabase } from './supabase';
import type { AstroCookies } from 'astro';

const AUTH_COOKIE_NAME = 'sb-auth-token';
const REFRESH_COOKIE_NAME = 'sb-refresh-token';

export interface AuthUser {
    id: string;
    email: string;
    role?: string;
}

export interface AuthSession {
    user: AuthUser;
    accessToken: string;
    refreshToken: string;
}

/**
 * Login with email and password
 */
export async function login(email: string, password: string): Promise<AuthSession> {
    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) {
        throw new Error(error.message);
    }

    if (!data.user || !data.session) {
        throw new Error('Login failed');
    }

    return {
        user: {
            id: data.user.id,
            email: data.user.email!,
            role: data.user.user_metadata?.role || 'admin',
        },
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token,
    };
}

/**
 * Logout current user
 */
export async function logout(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) {
        console.error('Logout error:', error);
    }
}

/**
 * Get current session from cookies
 */
export async function getSession(cookies: AstroCookies): Promise<AuthSession | null> {
    const accessToken = cookies.get(AUTH_COOKIE_NAME)?.value;
    const refreshToken = cookies.get(REFRESH_COOKIE_NAME)?.value;

    if (!accessToken) {
        return null;
    }

    try {
        // Verify the token with Supabase
        const { data: { user }, error } = await supabase.auth.getUser(accessToken);

        if (error || !user) {
            // Try to refresh the session
            if (refreshToken) {
                return await refreshSession(refreshToken);
            }
            return null;
        }

        return {
            user: {
                id: user.id,
                email: user.email!,
                role: user.user_metadata?.role || 'admin',
            },
            accessToken,
            refreshToken: refreshToken || '',
        };
    } catch {
        return null;
    }
}

/**
 * Refresh the session using refresh token
 */
async function refreshSession(refreshToken: string): Promise<AuthSession | null> {
    try {
        const { data, error } = await supabase.auth.refreshSession({
            refresh_token: refreshToken,
        });

        if (error || !data.user || !data.session) {
            return null;
        }

        return {
            user: {
                id: data.user.id,
                email: data.user.email!,
                role: data.user.user_metadata?.role || 'admin',
            },
            accessToken: data.session.access_token,
            refreshToken: data.session.refresh_token,
        };
    } catch {
        return null;
    }
}

/**
 * Set auth cookies after login
 */
export function setAuthCookies(cookies: AstroCookies, session: AuthSession): void {
    const cookieOptions = {
        path: '/',
        httpOnly: true,
        secure: import.meta.env.PROD,
        sameSite: 'lax' as const,
        maxAge: 60 * 60 * 24 * 7, // 7 days
    };

    cookies.set(AUTH_COOKIE_NAME, session.accessToken, cookieOptions);
    cookies.set(REFRESH_COOKIE_NAME, session.refreshToken, cookieOptions);
}

/**
 * Clear auth cookies on logout
 */
export function clearAuthCookies(cookies: AstroCookies): void {
    cookies.delete(AUTH_COOKIE_NAME, { path: '/' });
    cookies.delete(REFRESH_COOKIE_NAME, { path: '/' });
}

/**
 * Check if user has admin role
 */
export function isAdmin(user: AuthUser): boolean {
    return user.role === 'admin' || user.role === 'editor';
}

/**
 * Password validation
 */
export function validatePassword(password: string): { valid: boolean; message?: string } {
    if (password.length < 8) {
        return { valid: false, message: 'La contraseña debe tener al menos 8 caracteres' };
    }
    return { valid: true };
}

/**
 * Email validation
 */
export function validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}
