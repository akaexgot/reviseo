import type { APIRoute } from 'astro';
import {
    getServices,
    createService,
    updateService,
    deleteService
} from '../../../lib/supabase';

export const prerender = false;

// GET - List all services
export const GET: APIRoute = async () => {
    try {
        const services = await getServices(false);
        return new Response(JSON.stringify(services), {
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

// POST - Create new service
export const POST: APIRoute = async ({ request }) => {
    try {
        const data = await request.json();

        // Validate required fields
        if (!data.title || !data.slug) {
            return new Response(
                JSON.stringify({ error: 'Título y slug son requeridos' }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            );
        }

        const service = await createService(data);
        return new Response(JSON.stringify(service), {
            status: 201,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error: any) {
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};

// PUT - Update service
export const PUT: APIRoute = async ({ request }) => {
    try {
        const data = await request.json();
        const { id, ...updateData } = data;

        if (!id) {
            return new Response(
                JSON.stringify({ error: 'ID es requerido' }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            );
        }

        const service = await updateService(id, updateData);
        return new Response(JSON.stringify(service), {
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

// DELETE - Delete service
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

        await deleteService(id);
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
