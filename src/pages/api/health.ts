import type { APIRoute } from 'astro';
import { db } from '../../lib/db';

export const GET: APIRoute = async () => {
    try {
        const [ready] = await db()`select 1 from reviseo_migrations where version = 4`;
        if (!ready) return Response.json({ status: 'unavailable' }, { status: 503 });
        return Response.json({ status: 'ok' }, { headers: { 'Cache-Control': 'no-store' } });
    } catch {
        return Response.json({ status: 'unavailable' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
    }
};
