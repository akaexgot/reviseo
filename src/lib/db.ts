import postgres from 'postgres';

let connection: ReturnType<typeof postgres> | undefined;

export function db() {
    const url = process.env.DATABASE_URL ?? import.meta.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL no está configurada.');
    connection ??= postgres(url, {
        max: 5,
        connect_timeout: 5,
        idle_timeout: 30,
        connection: { statement_timeout: 8_000 },
    });
    return connection;
}
