import type { APIRoute } from 'astro';
import { uploadToCloudinary } from '../../../lib/cloudinary';
import { createMedia } from '../../../lib/supabase';

export const POST: APIRoute = async ({ request }) => {
    try {
        const formData = await request.formData();
        const file = formData.get('file') as File;
        const folder = (formData.get('folder') as string) || 'general';
        const altText = formData.get('alt_text') as string;

        if (!file) {
            return new Response(JSON.stringify({ error: 'No file provided' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        // Convert file to buffer
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // Upload to Cloudinary
        const result = await uploadToCloudinary(buffer, {
            folder: folder,
            resourceType: 'image'
        });

        // Save to media table
        await createMedia({
            filename: result.publicId,
            original_name: file.name,
            file_path: result.publicId,
            file_url: result.url,
            file_type: file.type,
            file_size: result.bytes,
            alt_text: altText || file.name,
            folder: folder
        });

        return new Response(JSON.stringify({
            url: result.url,
            publicId: result.publicId,
            width: result.width,
            height: result.height
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });

    } catch (error) {
        console.error('Upload error:', error);
        return new Response(JSON.stringify({
            error: 'Error uploading file',
            details: error instanceof Error ? error.message : 'Unknown error'
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};
