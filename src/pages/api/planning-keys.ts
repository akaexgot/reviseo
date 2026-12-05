import type { APIRoute } from 'astro';
import { createPlanningKey, PlanningError, revokePlanningKey } from '../../lib/planning';

export const POST: APIRoute = async ({ request, locals }) => {
    const respond = (data: unknown, status = 200) =>
        Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
    if (!locals.user) return respond({ error: 'Acceso restringido.' }, 401);
    try {
        const body = await request.json();
        if (body?.action === 'create') return respond({ token: await createPlanningKey(body.label) }, 201);
        if (body?.action === 'revoke') {
            await revokePlanningKey(body.id);
            return respond({ success: true });
        }
        return respond({ error: 'Acción inválida.' }, 400);
    } catch (error) {
        if (error instanceof PlanningError) return respond({ error: error.message }, error.status);
        console.error('Error al gestionar una clave', error instanceof Error ? error.name : 'Error');
        return respond({ error: 'No se pudo gestionar la clave.' }, 503);
    }
};
