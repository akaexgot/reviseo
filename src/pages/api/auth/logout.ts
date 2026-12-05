import type { APIRoute } from 'astro';
import { logout } from '../../../lib/auth';

export const POST: APIRoute = async ({ cookies, redirect }) => {
    try {
        await logout(cookies);
    } catch (error) {
        console.error('Error al cerrar la sesión', error instanceof Error ? error.name : 'Error');
    }
    return redirect('/admin/login', 303);
};
