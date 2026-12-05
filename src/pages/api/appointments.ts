import type { APIRoute } from 'astro';
import { appointmentDate } from '../../lib/appointment-calendar';
import { AppointmentError, availableTimes, bookAppointment } from '../../lib/appointments';

const respond = (data: unknown, status = 200) =>
    Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

export const GET: APIRoute = async ({ url }) => {
    const day = url.searchParams.get('day') || '';
    if (!appointmentDate(day)) return respond({ error: 'Selecciona un día válido.' }, 400);
    try {
        return respond({ day, times: await availableTimes(day) });
    } catch {
        return respond({ error: 'No se pudieron consultar las horas.' }, 503);
    }
};

async function readReservation(request: Request) {
    if (request.headers.get('content-type')?.split(';')[0] !== 'application/json' || !request.body) {
        throw new AppointmentError('La solicitud no tiene el formato esperado.', 400);
    }
    const reader = request.body.getReader();
    const buffer = new Uint8Array(2048);
    let length = 0;
    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (length + value.length > buffer.length) {
                await reader.cancel();
                throw new AppointmentError('La solicitud es demasiado grande.', 413);
            }
            buffer.set(value, length);
            length += value.length;
        }
    } finally {
        reader.releaseLock();
    }
    const body = JSON.parse(new TextDecoder().decode(buffer.subarray(0, length)));
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        throw new AppointmentError('La solicitud no es válida.', 400);
    }
    return body as Record<string, unknown>;
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
    try {
        const data = await readReservation(request);
        return respond(await bookAppointment(data, clientAddress), 201);
    } catch (error) {
        if (error instanceof AppointmentError) return respond({ error: error.message }, error.status);
        if (error instanceof SyntaxError) return respond({ error: 'La solicitud no es válida.' }, 400);
        return respond({ error: 'No se pudo reservar. Vuelve a intentarlo.' }, 503);
    }
};
