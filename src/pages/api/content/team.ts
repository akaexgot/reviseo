import type { APIRoute } from 'astro';
import {
    getTeamMembers,
    createTeamMember,
    updateTeamMember,
    deleteTeamMember
} from '../../../lib/supabase';

export const GET: APIRoute = async () => {
    try {
        const members = await getTeamMembers(false);
        return new Response(JSON.stringify(members), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        return new Response(JSON.stringify({ error: 'Error fetching team members' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};

export const POST: APIRoute = async ({ request }) => {
    try {
        const body = await request.json();
        const member = await createTeamMember(body);
        return new Response(JSON.stringify(member), {
            status: 201,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        return new Response(JSON.stringify({ error: 'Error creating team member' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};

export const PUT: APIRoute = async ({ request }) => {
    try {
        const body = await request.json();
        const { id, ...data } = body;
        const member = await updateTeamMember(id, data);
        return new Response(JSON.stringify(member), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        return new Response(JSON.stringify({ error: 'Error updating team member' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};

export const DELETE: APIRoute = async ({ request }) => {
    try {
        const { id } = await request.json();
        await deleteTeamMember(id);
        return new Response(JSON.stringify({ success: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        return new Response(JSON.stringify({ error: 'Error deleting team member' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};
