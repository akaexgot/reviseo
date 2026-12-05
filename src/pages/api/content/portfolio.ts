import type { APIRoute } from 'astro';
import { canEditWork } from '../../../lib/roles';
import { createProject, updateProject } from '../../../lib/content';
import { publicWebsite } from '../../../lib/portfolio';

export const POST: APIRoute = async ({ request, locals }) => {
    if (!locals.user) return Response.json({ error: 'Acceso restringido.' }, { status: 401 });
    if (!canEditWork(locals.user.role)) return Response.json({ error: 'Tu rol no puede editar el portfolio.' }, { status: 403 });
    try {
        const input = await request.json();
        if (!input || typeof input !== 'object') return Response.json({ error: 'Solicitud inválida.' }, { status: 400 });
        const title = typeof input.title === 'string' ? input.title.trim() : '';
        const category = typeof input.category === 'string' ? input.category.trim() : '';
        const website = publicWebsite(input.project_url);
        const order = Number(input.display_order);
        const id = input.id === '' ? null : Number(input.id);

        if (!title || title.length > 120 || category.length > 80 || !website ||
            !Number.isInteger(order) || order < 0 || order > 9999 ||
            (id !== null && (!Number.isSafeInteger(id) || id < 1))) {
            return Response.json({ error: 'Revisa el nombre, la URL pública HTTPS y el orden.' }, { status: 400 });
        }

        const fields = {
            title, category, project_url: website.href,
            display_order: order, is_active: input.is_active === true,
        };
        if (id !== null) {
            await updateProject(id, fields);
        } else {
            const slug = title.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
                .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
            if (!slug) return Response.json({ error: 'El nombre debe contener alguna letra o número.' }, { status: 400 });
            await createProject({ ...fields, slug });
        }
        return Response.json({ success: true });
    } catch (error) {
        if (error instanceof SyntaxError) return Response.json({ error: 'Solicitud inválida.' }, { status: 400 });
        if (error && typeof error === 'object' && 'code' in error && error.code === '23505') {
            return Response.json({ error: 'Ya existe un proyecto con ese nombre. Puedes editarlo desde la lista.' }, { status: 409 });
        }
        console.error('Error al guardar el portfolio', error instanceof Error ? error.name : 'Error');
        return Response.json({ error: 'No se pudo guardar el proyecto.' }, { status: 500 });
    }
};
