import type { APIRoute } from 'astro';
import { AppointmentError, cancelAppointment } from '../../lib/appointments';
import { canManageTeam } from '../../lib/roles';

export const POST: APIRoute = async ({ request, locals }) => {
    if (!canManageTeam(locals.user?.role)) return Response.json({ error: 'Acceso restringido.' }, { status: 403 });
    const data = await request.json().catch(() => null);
    if (typeof data?.id !== 'string') return Response.json({ error: 'Selecciona una cita válida.' }, { status: 400 });
    try {
        await cancelAppointment(data.id);
        return Response.json({ success: true });
    } catch (error) {
        return error instanceof AppointmentError ? Response.json({ error: error.message }, { status: error.status }) :
            Response.json({ error: 'No se pudo cancelar la cita.' }, { status: 503 });
    }
};
