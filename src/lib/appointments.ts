import { digest } from './auth';
import { timesForDay } from './appointment-calendar';
import { db } from './db';

type Channel = 'phone' | 'whatsapp';
type Appointment = {
    id: string; day: string; time: string; contact_name: string; contact_phone: string;
    channel: Channel; cancelled_at: Date | null;
};

export class AppointmentError extends Error {
    constructor(message: string, readonly status: number) {
        super(message);
    }
}

export async function availableTimes(day: string) {
    const times = timesForDay(day);
    if (!times.length) return times;
    const rows = await db()< { time: string }[] >`select to_char(day + starts_at, 'HH24:MI') as time
        from appointments where day = ${day}::date and cancelled_at is null`;
    const reserved = new Set(rows.map(row => row.time));
    return times.filter(time => !reserved.has(time));
}

function contactPhone(value: unknown) {
    if (typeof value !== 'string' || value.length > 32 || !/^[+\d\s()-]+$/.test(value)) return '';
    let phone = value.replace(/[\s()-]/g, '');
    if (phone.startsWith('00')) phone = '+' + phone.slice(2);
    if (/^[6-9]\d{8}$/.test(phone)) phone = '+34' + phone;
    return /^\+[1-9]\d{7,14}$/.test(phone) ? phone : '';
}

async function limitBookings(address: string) {
    const key = digest('voluntary-appointment:' + address);
    const sql = db();
    const [limit] = await sql`insert into appointment_rate_limits (rate_key, expires_at, attempts)
        values (${key}, now() + interval '1 hour', 1)
        on conflict (rate_key) do update set
            attempts = case when appointment_rate_limits.expires_at <= now() then 1
                else appointment_rate_limits.attempts + 1 end,
            expires_at = case when appointment_rate_limits.expires_at <= now() then excluded.expires_at
                else appointment_rate_limits.expires_at end
        returning attempts`;
    await sql`delete from appointment_rate_limits where rate_key in (
        select rate_key from appointment_rate_limits where expires_at < now() - interval '1 day' limit 100
    )`;
    if (limit.attempts > 8) throw new AppointmentError('Has hecho varios intentos. Vuelve a probar en una hora.', 429);
}

export async function bookAppointment(data: Record<string, unknown>, address: string) {
    const { day, time, channel } = data;
    const name = typeof data.name === 'string' ? data.name.trim() : '';
    const phone = contactPhone(data.phone);
    if (!name || name.length > 100 || /[\u0000-\u001f]/u.test(name) || !phone ||
        (channel !== 'phone' && channel !== 'whatsapp')) {
        throw new AppointmentError('Revisa el nombre, el teléfono y el tipo de cita.', 400);
    }
    if (typeof day !== 'string' || typeof time !== 'string' || !timesForDay(day).includes(time)) {
        throw new AppointmentError('Selecciona una hora disponible en el calendario.', 400);
    }
    await limitBookings(address);
    return db().begin(async sql => {
        await sql`select pg_advisory_xact_lock(194984125, hashtext(${phone}))`;
        const [active] = await sql`select count(*)::int as count from appointments where contact_phone = ${phone}
            and cancelled_at is null and day + starts_at >= now() at time zone 'Europe/Madrid'`;
        if (active.count >= 3) throw new AppointmentError('Este teléfono ya tiene varias citas programadas.', 409);
        const [booking] = await sql`insert into appointments (day, starts_at, contact_name, contact_phone, channel)
            select ${day}::date, ${time}::time, ${name}, ${phone}, ${channel}
            where ${day}::date + ${time}::time > now() at time zone 'Europe/Madrid'
            on conflict (day, starts_at) where cancelled_at is null do nothing returning id`;
        if (!booking) throw new AppointmentError('Esa hora ya no está disponible. Elige otra.', 409);
        return { day, time, channel };
    });
}

export function listAppointments(history: boolean) {
    const sql = db();
    return sql<Appointment[]>`select id, day::text, to_char(day + starts_at, 'HH24:MI') as time,
        contact_name, contact_phone, channel, cancelled_at from appointments
        where ${history
            ? sql`(cancelled_at is not null or day + starts_at < now() at time zone 'Europe/Madrid')`
            : sql`cancelled_at is null and day + starts_at >= now() at time zone 'Europe/Madrid'`}
        order by ${history ? sql`day desc, starts_at desc` : sql`day, starts_at`} limit 100`;
}

export async function cancelAppointment(id: string) {
    if (!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)) {
        throw new AppointmentError('El identificador de la cita no es válido.', 400);
    }
    const [row] = await db()`update appointments set cancelled_at = now()
        where id = ${id} and cancelled_at is null and day + starts_at >= now() at time zone 'Europe/Madrid'
        returning id`;
    if (!row) throw new AppointmentError('La cita ya no está pendiente.', 409);
}
