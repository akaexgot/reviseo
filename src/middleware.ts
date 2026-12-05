import { defineMiddleware } from 'astro:middleware';
import { getSession } from './lib/auth';
import { getSiteSettings } from './lib/content';
import { canEditWork, canManageTeam, type Role } from './lib/roles';

const loginPaths = new Set(['/admin/login', '/admin/activate']);
const privateAPIs = ['/api/content', '/api/design', '/api/settings', '/api/leads', '/api/media', '/api/upload', '/api/planning-keys', '/api/admin-users', '/api/admin-appointments'];
const maintenanceExclusions = ['/maintenance', '/admin', '/api', '/demo-cbd', '/demo-chiringuito', '/demo-rincon'];
const safeMethods = new Set(['GET', 'HEAD', 'OPTIONS']);

function under(pathname: string, prefix: string) {
    return pathname === prefix || pathname.startsWith(prefix + '/');
}

function permits(pathname: string, method: string, role: Role) {
    if (loginPaths.has(pathname) || ['/admin', '/admin/accesses', '/admin/planning'].includes(pathname)) return true;
    if (pathname === '/api/planning') return safeMethods.has(method) || canEditWork(role);
    if (pathname === '/admin/portfolio' || pathname === '/api/content/portfolio') return canEditWork(role);
    return canManageTeam(role);
}

export const onRequest = defineMiddleware(async (context, next) => {
    const { request } = context;
    let pathname;
    try {
        pathname = decodeURIComponent(context.url.pathname).replace(/\/+/g, '/').replace(/\/+$/, '') || '/';
    } catch {
        return new Response('Dirección inválida.', { status: 400 });
    }
    const adminPage = under(pathname, '/admin');
    const privateAPI = privateAPIs.some(prefix => under(pathname, prefix));
    const planning = pathname === '/api/planning';
    const bearer = planning && request.headers.has('authorization');
    const authAPI = under(pathname, '/api/auth');
    const privateResponse = adminPage || privateAPI || planning || authAPI;

    if (!safeMethods.has(request.method) && (privateResponse || pathname === '/api/appointments') && !bearer) {
        const origin = request.headers.get('origin');
        const accepted = import.meta.env.PROD
            ? [process.env.REVISEO_ORIGIN || 'https://reviseo.es', 'https://www.reviseo.es'] : [context.url.origin];
        if (!origin || !accepted.includes(origin)) {
            return Response.json({ error: 'Origen de la solicitud no permitido.' }, { status: 403 });
        }
    }

    if ((adminPage || privateAPI || planning) && !bearer) {
        try {
            const session = await getSession(context.cookies);
            if (session) {
                if (!permits(pathname, request.method, session.user.role)) {
                    const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };
                    const error = 'Tu rol no tiene acceso a esta sección.';
                    return adminPage
                        ? new Response(error, { status: 403, headers: { ...headers, 'Content-Type': 'text/plain; charset=utf-8' } })
                        : Response.json({ error }, { status: 403, headers });
                }
                context.locals.user = session.user;
                context.locals.authSession = session;
                if (loginPaths.has(pathname) || pathname === '/admin') return context.redirect('/admin/planning', 303);
            } else if (privateAPI) {
                return Response.json({ error: 'Acceso restringido.' }, { status: 401 });
            } else if (adminPage && !loginPaths.has(pathname)) {
                return context.redirect('/admin/login', 303);
            }
        } catch {
            return new Response('El panel no está disponible temporalmente.', { status: 503 });
        }
    }

    if (!maintenanceExclusions.some(path => under(pathname, path))) {
        try {
            const settings = await getSiteSettings();
            if (settings?.maintenance_mode === true) return context.redirect('/maintenance');
        } catch {
            // Keep the public pages available when optional CMS settings cannot be read.
        }
    }

    if (request.method === 'GET' || request.method === 'HEAD') {
        const casePath = /^\/portfolio\/([a-z0-9-]+)$/.exec(pathname);
        if (casePath) return context.redirect('/?proyecto=' + casePath[1] + '#explora', 302);
        if (pathname === '/portfolio' || /^\/demo-[a-z0-9-]+$/.test(pathname)) {
            return context.redirect('/#explora', 302);
        }
        if (['/about', '/services', '/contact'].includes(pathname) || under(pathname, '/blog')) {
            return context.redirect('/#estudio', 302);
        }
    }

    const response = await next();
    if (privateResponse) {
        response.headers.set('Cache-Control', 'no-store');
        response.headers.set('X-Robots-Tag', 'noindex, nofollow');
        response.headers.set('Referrer-Policy', 'no-referrer');
    }
    return response;
});
