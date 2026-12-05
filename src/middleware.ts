import { defineMiddleware } from 'astro:middleware';
import { getSession } from './lib/auth';
import { getSiteSettings } from './lib/content';

const loginPaths = new Set(['/admin/login', '/admin/activate']);
const privateAPIs = ['/api/content', '/api/design', '/api/settings', '/api/leads', '/api/media', '/api/upload', '/api/planning-keys'];
const maintenanceExclusions = ['/maintenance', '/admin', '/api', '/demo-cbd', '/demo-chiringuito', '/demo-rincon'];
const safeMethods = new Set(['GET', 'HEAD', 'OPTIONS']);
const portfolioPaths = new Set(['laeseprod', 'slc-cuts', 'uvegas', 'video-marketing-sevilla']);

function under(pathname: string, prefix: string) {
    return pathname === prefix || pathname.startsWith(prefix + '/');
}

export const onRequest = defineMiddleware(async (context, next) => {
    const { request } = context;
    const pathname = context.url.pathname.replace(/\/+$/, '') || '/';
    const adminPage = under(pathname, '/admin');
    const privateAPI = privateAPIs.some(prefix => under(pathname, prefix));
    const planning = pathname === '/api/planning';
    const bearer = planning && request.headers.has('authorization');
    const authAPI = under(pathname, '/api/auth');
    const privateResponse = adminPage || privateAPI || planning || authAPI;

    if (!safeMethods.has(request.method) && privateResponse && !bearer) {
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
                context.locals.user = session.user;
                if (loginPaths.has(pathname)) return context.redirect('/admin/planning', 303);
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
        if (casePath) return context.redirect(portfolioPaths.has(casePath[1]) ? '/?proyecto=' + casePath[1] + '#explora' : '/#proyectos', 302);
        if (pathname === '/portfolio' || /^\/demo-[a-z0-9-]+$/.test(pathname)) {
            return context.redirect('/#proyectos', 302);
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
