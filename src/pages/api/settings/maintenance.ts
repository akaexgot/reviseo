import type { APIRoute } from 'astro';
import { getSiteSettings, updateSiteSettings } from '../../../lib/supabase';

export const prerender = false;

// GET: returns current maintenance mode status
export const GET: APIRoute = async () => {
    try {
        const settings = await getSiteSettings();
        return new Response(JSON.stringify({
            maintenance_mode: settings?.maintenance_mode ?? false
        }), {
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

// PUT: toggle maintenance mode
export const PUT: APIRoute = async ({ request }) => {
    try {
        const { maintenance_mode } = await request.json();
        const settings = await updateSiteSettings({ maintenance_mode: !!maintenance_mode });
        return new Response(JSON.stringify({
            maintenance_mode: settings.maintenance_mode
        }), {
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
