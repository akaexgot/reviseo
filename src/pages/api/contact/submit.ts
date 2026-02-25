import type { APIRoute } from 'astro';
import { createContact } from '../../../lib/supabase';
import { sendContactNotification, sendContactConfirmation } from '../../../lib/resend';

export const prerender = false;

export const POST: APIRoute = async ({ request, clientAddress }) => {
    try {
        const data = await request.json();
        const { name, email, phone, service, message } = data;

        // Validate required fields
        if (!name || !email || !message) {
            return new Response(
                JSON.stringify({ error: 'Nombre, email y mensaje son requeridos' }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            );
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return new Response(
                JSON.stringify({ error: 'Email no válido' }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            );
        }

        // Save to database
        const contact = await createContact({
            name,
            email,
            phone: phone || null,
            service_interest: service || null,
            message,
            source_page: 'contact',
            ip_address: clientAddress,
            user_agent: request.headers.get('user-agent'),
            status: 'new'
        });

        // Send notification email to admin
        try {
            await sendContactNotification({
                name,
                email,
                phone,
                service,
                message
            });
        } catch (emailError) {
            console.error('Failed to send admin notification:', emailError);
            // Don't fail the request if email fails
        }

        // Send confirmation email to user
        try {
            await sendContactConfirmation({ name, email });
        } catch (emailError) {
            console.error('Failed to send confirmation email:', emailError);
            // Don't fail the request if email fails
        }

        return new Response(
            JSON.stringify({
                success: true,
                message: 'Mensaje enviado correctamente',
                id: contact.id
            }),
            { status: 201, headers: { 'Content-Type': 'application/json' } }
        );

    } catch (error: any) {
        console.error('Contact form error:', error);
        return new Response(
            JSON.stringify({ error: 'Error al enviar el mensaje. Inténtalo de nuevo.' }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
        );
    }
};
