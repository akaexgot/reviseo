import type { APIRoute } from 'astro';
import { createChatbotLead } from '../../lib/supabase';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
    try {
        const data = await request.json();

        // Validate required fields
        if (!data.name || !data.email) {
            return new Response(
                JSON.stringify({ error: 'Nombre y email son requeridos' }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            );
        }

        const lead = await createChatbotLead({
            name: data.name,
            email: data.email,
            phone: data.phone || null,
            project_type: data.project_type || null,
            reference_urls: data.reference_urls || null,
            budget: data.budget || null,
            timeline: data.timeline || null,
            additional_notes: data.additional_notes || null,
            status: 'new',
        });

        return new Response(JSON.stringify({ success: true, lead }), {
            status: 201,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error: any) {
        console.error('Chatbot lead error:', error);
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};
