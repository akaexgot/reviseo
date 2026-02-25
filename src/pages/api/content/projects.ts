import type { APIRoute } from 'astro';
import { getProjects, createProject, updateProject, deleteProject } from '../../../lib/supabase';

export const prerender = false;

export const GET: APIRoute = async () => {
    try {
        const projects = await getProjects(false);
        return new Response(JSON.stringify(projects), { status: 200, headers: { 'Content-Type': 'application/json' } });
    } catch (error: any) {
        return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: { 'Content-Type': 'application/json' } });
    }
};

export const POST: APIRoute = async ({ request }) => {
    try {
        const data = await request.json();
        if (!data.title || !data.slug) {
            return new Response(JSON.stringify({ error: 'Título y slug son requeridos' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
        }
        const project = await createProject(data);
        return new Response(JSON.stringify(project), { status: 201, headers: { 'Content-Type': 'application/json' } });
    } catch (error: any) {
        return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: { 'Content-Type': 'application/json' } });
    }
};

export const PUT: APIRoute = async ({ request }) => {
    try {
        const data = await request.json();
        const { id, ...updateData } = data;
        if (!id) {
            return new Response(JSON.stringify({ error: 'ID es requerido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
        }
        const project = await updateProject(id, updateData);
        return new Response(JSON.stringify(project), { status: 200, headers: { 'Content-Type': 'application/json' } });
    } catch (error: any) {
        return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: { 'Content-Type': 'application/json' } });
    }
};

export const DELETE: APIRoute = async ({ request }) => {
    try {
        const { id } = await request.json();
        if (!id) {
            return new Response(JSON.stringify({ error: 'ID es requerido' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
        }
        await deleteProject(id);
        return new Response(JSON.stringify({ success: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    } catch (error: any) {
        return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: { 'Content-Type': 'application/json' } });
    }
};
