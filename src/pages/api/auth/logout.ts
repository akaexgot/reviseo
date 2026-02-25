import type { APIRoute } from 'astro';
import { logout, clearAuthCookies } from '../../../lib/auth';

export const prerender = false;

export const POST: APIRoute = async ({ cookies, redirect }) => {
    try {
        // Logout from Supabase
        await logout();

        // Clear cookies
        clearAuthCookies(cookies);

        // Redirect to login
        return redirect('/admin/login');

    } catch (error) {
        console.error('Logout error:', error);

        // Still clear cookies and redirect even if logout fails
        clearAuthCookies(cookies);
        return redirect('/admin/login');
    }
};
