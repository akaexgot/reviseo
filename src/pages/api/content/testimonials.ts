import type { APIRoute } from 'astro';
import {
    getTestimonials,
    createTestimonial,
    updateTestimonial,
    deleteTestimonial
} from '../../../lib/supabase';

export const GET: APIRoute = async () => {
    try {
        const testimonials = await getTestimonials(false);
        return new Response(JSON.stringify(testimonials), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        return new Response(JSON.stringify({ error: 'Error fetching testimonials' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};

export const POST: APIRoute = async ({ request }) => {
    try {
        const body = await request.json();
        const testimonial = await createTestimonial(body);
        return new Response(JSON.stringify(testimonial), {
            status: 201,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        return new Response(JSON.stringify({ error: 'Error creating testimonial' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};

export const PUT: APIRoute = async ({ request }) => {
    try {
        const body = await request.json();
        const { id, ...data } = body;
        const testimonial = await updateTestimonial(id, data);
        return new Response(JSON.stringify(testimonial), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        return new Response(JSON.stringify({ error: 'Error updating testimonial' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};

export const DELETE: APIRoute = async ({ request }) => {
    try {
        const { id } = await request.json();
        await deleteTestimonial(id);
        return new Response(JSON.stringify({ success: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        return new Response(JSON.stringify({ error: 'Error deleting testimonial' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};
