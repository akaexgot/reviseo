import type { APIRoute } from 'astro';
import { getPlanning, PlanningError, planningActor, savePlanning } from '../../lib/planning';
import { canEditWork } from '../../lib/roles';

const respond = (data: unknown, status = 200) =>
    Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

export const GET: APIRoute = async ({ request, locals }) => {
    try {
        const actor = locals.user?.name ?? await planningActor(request.headers.get('authorization'));
        if (!actor) return respond({ error: 'Acceso restringido.' }, 401);
        return respond(await getPlanning());
    } catch (error) {
        console.error('Error al consultar la planificación', error instanceof Error ? error.name : 'Error');
        return respond({ error: 'La planificación no está disponible.' }, 503);
    }
};

export const POST: APIRoute = async ({ request, locals }) => {
    try {
        if (locals.user && !canEditWork(locals.user.role)) return respond({ error: 'Tu rol solo puede consultar la planificación.' }, 403);
        const actor = locals.user?.name ?? await planningActor(request.headers.get('authorization'));
        if (!actor) return respond({ error: 'Acceso restringido.' }, 401);
        let data;
        try {
            data = await request.json();
        } catch {
            return respond({ error: 'Solicitud inválida.' }, 400);
        }
        if (!data || typeof data !== 'object' || Array.isArray(data)) return respond({ error: 'Solicitud inválida.' }, 400);
        return respond({ item: await savePlanning(data, actor) }, data.id ? 200 : 201);
    } catch (error) {
        if (error instanceof PlanningError) return respond({ error: error.message }, error.status);
        console.error('Error al guardar la planificación', error instanceof Error ? error.name : 'Error');
        return respond({ error: 'No se pudo guardar el cambio.' }, 503);
    }
};
