import type { APIRoute } from 'astro';
import { activate, authLimit, login, normalizedEmail, passwordLength, setAuthCookies, validateEmail } from './auth';

export function authRequest(mode: 'login' | 'activate'): APIRoute {
    return async (context) => {
        let body: Record<string, unknown>;
        try {
            body = await context.request.json();
        } catch {
            return Response.json({ error: 'Solicitud inválida.' }, { status: 400 });
        }
        if (!body || typeof body !== 'object') {
            return Response.json({ error: 'Solicitud inválida.' }, { status: 400 });
        }
        const email = normalizedEmail(body.email);
        const { password, code } = body;
        if (!validateEmail(email) || !passwordLength(password)) {
            return Response.json({ error: 'Introduce tu correo y una contraseña de 12 caracteres o más.' }, { status: 400 });
        }
        try {
            if (!await authLimit(email, context.clientAddress, mode)) {
                return Response.json({ error: 'Demasiados intentos. Espera 15 minutos.' }, { status: 429 });
            }
            const session = mode === 'login'
                ? await login(email, password)
                : typeof code === 'string' && await activate(email, code.trim(), password);
            if (!session) {
                const error = mode === 'login' ? 'El correo o la contraseña no son válidos.' : 'El correo o el código de activación no son válidos.';
                return Response.json({ error }, { status: 401 });
            }
            setAuthCookies(context.cookies, session, context.url.protocol === 'https:' || process.env.NODE_ENV === 'production');
            return Response.json({ success: true, user: { email: session.user.email, role: session.user.role } });
        } catch (error) {
            console.error('Error de acceso al panel', error instanceof Error ? error.name : 'Error');
            return Response.json({ error: 'El servicio de acceso no está disponible.' }, { status: 503 });
        }
    };
}
