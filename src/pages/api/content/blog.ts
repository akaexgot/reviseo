import type { APIRoute } from 'astro';
import {
    getBlogPosts,
    createBlogPost,
    updateBlogPost,
    deleteBlogPost,
    getBlogCategories
} from '../../../lib/supabase';

export const GET: APIRoute = async ({ url }) => {
    try {
        const type = url.searchParams.get('type');

        if (type === 'categories') {
            const categories = await getBlogCategories();
            return new Response(JSON.stringify(categories), {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const posts = await getBlogPosts(false);
        return new Response(JSON.stringify(posts), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        return new Response(JSON.stringify({ error: 'Error fetching blog data' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};

export const POST: APIRoute = async ({ request }) => {
    try {
        const body = await request.json();
        const post = await createBlogPost(body);
        return new Response(JSON.stringify(post), {
            status: 201,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        return new Response(JSON.stringify({ error: 'Error creating blog post' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};

export const PUT: APIRoute = async ({ request }) => {
    try {
        const body = await request.json();
        const { id, ...data } = body;
        const post = await updateBlogPost(id, data);
        return new Response(JSON.stringify(post), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        return new Response(JSON.stringify({ error: 'Error updating blog post' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};

export const DELETE: APIRoute = async ({ request }) => {
    try {
        const { id } = await request.json();
        await deleteBlogPost(id);
        return new Response(JSON.stringify({ success: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        return new Response(JSON.stringify({ error: 'Error deleting blog post' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};
