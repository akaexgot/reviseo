import type { APIRoute } from 'astro';
import { subscribeToNewsletter } from '../../../lib/supabase';
import { sendNewsletterWelcome } from '../../../lib/resend';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
    try {
        const data = await request.json();
        const { email } = data;

        // Validate email
        if (!email) {
            return new Response(
                JSON.stringify({ error: 'Email es requerido' }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            );
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return new Response(
                JSON.stringify({ error: 'Email no válido' }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            );
        }

        // Subscribe to newsletter
        await subscribeToNewsletter(email);

        // Send welcome email
        try {
            await sendNewsletterWelcome(email);
        } catch (emailError) {
            console.error('Failed to send welcome email:', emailError);
        }

        return new Response(
            JSON.stringify({
                success: true,
                message: '¡Gracias por suscribirte!'
            }),
            { status: 201, headers: { 'Content-Type': 'application/json' } }
        );

    } catch (error: any) {
        console.error('Newsletter subscription error:', error);

        // Check if it's a duplicate email error
        if (error.code === '23505') {
            return new Response(
                JSON.stringify({ success: true, message: 'Ya estás suscrito' }),
                { status: 200, headers: { 'Content-Type': 'application/json' } }
            );
        }

        return new Response(
            JSON.stringify({ error: 'Error al suscribirse' }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
        );
    }
};
