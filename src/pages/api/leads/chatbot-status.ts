import type { APIRoute } from 'astro';
import { updateChatbotLeadStatus, deleteChatbotLead } from '../../../lib/supabase';

export const prerender = false;

// PUT - Update chatbot lead status
export const PUT: APIRoute = async ({ request }) => {
    try {
        const data = await request.json();
        const { id, status, notes } = data;

        if (!id || !status) {
            return new Response(
                JSON.stringify({ error: 'ID y estado son requeridos' }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            );
        }

        const lead = await updateChatbotLeadStatus(id, status, notes);
        return new Response(JSON.stringify(lead), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error: any) {
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};

// DELETE - Delete chatbot lead
export const DELETE: APIRoute = async ({ request }) => {
    try {
        const data = await request.json();
        const { id } = data;

        if (!id) {
            return new Response(
                JSON.stringify({ error: 'ID es requerido' }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            );
        }

        await deleteChatbotLead(id);
        return new Response(JSON.stringify({ success: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error: any) {
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};
