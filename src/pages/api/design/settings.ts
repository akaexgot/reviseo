import type { APIRoute } from 'astro';
import { getDesignSettings, updateDesignSettings } from '../../../lib/supabase';

export const prerender = false;

export const GET: APIRoute = async () => {
    try {
        const settings = await getDesignSettings();
        return new Response(JSON.stringify(settings), {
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

export const PUT: APIRoute = async ({ request }) => {
    try {
        const data = await request.json();
        const settings = await updateDesignSettings(data);
        return new Response(JSON.stringify(settings), {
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
