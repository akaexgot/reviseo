import type { APIRoute } from 'astro';
import { changeTeam, TeamError } from '../../lib/team';

export const POST: APIRoute = async ({ request, locals }) => {
    const respond = (data: unknown, status = 200) =>
        Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
    if (!locals.authSession) return respond({ error: 'Acceso restringido.' }, 401);
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object' || Array.isArray(body)) return respond({ error: 'Solicitud inválida.' }, 400);
    try {
        const result = await changeTeam(locals.authSession, body);
        return respond(result, body.action === 'invite' ? 201 : 200);
    } catch (error) {
        if (error instanceof TeamError) return respond({ error: error.message }, error.status);
        console.error('Error al gestionar una cuenta', error instanceof Error ? error.name : 'Error');
        return respond({ error: 'No se pudo gestionar la cuenta.' }, 503);
    }
};
