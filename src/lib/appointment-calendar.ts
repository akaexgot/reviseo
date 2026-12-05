const madrid = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

export const APPOINTMENT_DAYS = 45;
export const APPOINTMENT_TIMES = Array.from({ length: 18 }, (_, index) =>
    String(9 + Math.floor(index / 2)).padStart(2, '0') + (index % 2 ? ':30' : ':00'),
);

export function appointmentDate(day: string) {
    const date = new Date(day + 'T00:00:00Z');
    return /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(date.valueOf()) &&
        date.toISOString().slice(0, 10) === day ? date : null;
}

export function businessDay(date: Date) {
    return date.getUTCDay() > 0 && date.getUTCDay() < 6;
}

export function bookingWindow(now = new Date()) {
    const [day, time] = madrid.format(now).split(' ');
    const end = appointmentDate(day)!;
    end.setUTCDate(end.getUTCDate() + APPOINTMENT_DAYS);
    return { day, time, end: end.toISOString().slice(0, 10) };
}

export function timesForDay(day: string, now = new Date()) {
    const window = bookingWindow(now);
    const date = appointmentDate(day);
    if (!date || day < window.day || day > window.end || !businessDay(date)) return [];
    return APPOINTMENT_TIMES.filter(time => day > window.day || time > window.time);
}
