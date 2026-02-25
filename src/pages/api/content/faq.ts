import type { APIRoute } from 'astro';
import {
    getFaqs,
    createFaq,
    updateFaq,
    deleteFaq
} from '../../../lib/supabase';

export const GET: APIRoute = async () => {
    try {
        const faqs = await getFaqs(false);
        return new Response(JSON.stringify(faqs), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        return new Response(JSON.stringify({ error: 'Error fetching FAQs' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};

export const POST: APIRoute = async ({ request }) => {
    try {
        const body = await request.json();
        const faq = await createFaq(body);
        return new Response(JSON.stringify(faq), {
            status: 201,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        return new Response(JSON.stringify({ error: 'Error creating FAQ' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};

export const PUT: APIRoute = async ({ request }) => {
    try {
        const body = await request.json();
        const { id, ...data } = body;
        const faq = await updateFaq(id, data);
        return new Response(JSON.stringify(faq), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        return new Response(JSON.stringify({ error: 'Error updating FAQ' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};

export const DELETE: APIRoute = async ({ request }) => {
    try {
        const { id } = await request.json();
        await deleteFaq(id);
        return new Response(JSON.stringify({ success: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        return new Response(JSON.stringify({ error: 'Error deleting FAQ' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};
