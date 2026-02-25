import type { APIRoute } from 'astro';
import { updateContactStatus } from '../../../lib/supabase';

export const prerender = false;

export const PUT: APIRoute = async ({ request }) => {
    try {
        const { id, status, notes } = await request.json();

        if (!id || !status) {
            return new Response(
                JSON.stringify({ error: 'ID y estado son requeridos' }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            );
        }

        const validStatuses = ['new', 'contacted', 'converted', 'archived'];
        if (!validStatuses.includes(status)) {
            return new Response(
                JSON.stringify({ error: 'Estado no válido' }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            );
        }

        const contact = await updateContactStatus(id, status, notes);
        return new Response(JSON.stringify(contact), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (error: any) {
        return new Response(
            JSON.stringify({ error: error.message }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
        );
    }
};
