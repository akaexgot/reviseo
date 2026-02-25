import type { APIRoute } from 'astro';
import { uploadToCloudinary } from '../../../lib/cloudinary';
import { createMedia } from '../../../lib/supabase';

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
    try {
        const formData = await request.formData();
        const file = formData.get('file') as File;
        const folder = formData.get('folder') as string || 'general';

        if (!file) {
            return new Response(
                JSON.stringify({ error: 'No se proporcionó ningún archivo' }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            );
        }

        // Validate file type
        const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml'];
        if (!allowedTypes.includes(file.type)) {
            return new Response(
                JSON.stringify({ error: 'Tipo de archivo no permitido. Usa JPG, PNG, GIF, WebP o SVG.' }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            );
        }

        // Validate file size (max 10MB)
        const maxSize = 10 * 1024 * 1024;
        if (file.size > maxSize) {
            return new Response(
                JSON.stringify({ error: 'El archivo es demasiado grande. Máximo 10MB.' }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            );
        }

        // Convert file to buffer
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // Upload to Cloudinary
        const result = await uploadToCloudinary(buffer, {
            folder,
            transformation: [
                { quality: 'auto:best' },
                { fetch_format: 'auto' }
            ]
        });

        // Save to database
        const media = await createMedia({
            filename: result.publicId.split('/').pop(),
            original_name: file.name,
            file_path: result.publicId,
            file_url: result.url,
            file_type: file.type,
            file_size: result.bytes,
            folder
        });

        return new Response(
            JSON.stringify({
                success: true,
                url: result.url,
                publicId: result.publicId,
                width: result.width,
                height: result.height,
                media
            }),
            { status: 201, headers: { 'Content-Type': 'application/json' } }
        );

    } catch (error: any) {
        console.error('Upload error:', error);
        return new Response(
            JSON.stringify({ error: 'Error al subir el archivo: ' + error.message }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
        );
    }
};
