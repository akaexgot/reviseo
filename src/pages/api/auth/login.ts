import type { APIRoute } from 'astro';
import { login, setAuthCookies, validateEmail } from '../../../lib/auth';

export const prerender = false;

export const POST: APIRoute = async ({ request, cookies }) => {
    try {
        const body = await request.json();
        const { email, password } = body;

        // Validate input
        if (!email || !password) {
            return new Response(
                JSON.stringify({ error: 'Email y contraseña son requeridos' }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            );
        }

        if (!validateEmail(email)) {
            return new Response(
                JSON.stringify({ error: 'Email no válido' }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            );
        }

        // Attempt login
        const session = await login(email, password);

        // Set auth cookies
        setAuthCookies(cookies, session);

        return new Response(
            JSON.stringify({
                success: true,
                user: {
                    email: session.user.email,
                    role: session.user.role
                }
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } }
        );

    } catch (error: any) {
        console.error('Login error:', error);

        return new Response(
            JSON.stringify({ error: error.message || 'Error al iniciar sesión' }),
            { status: 401, headers: { 'Content-Type': 'application/json' } }
        );
    }
};
