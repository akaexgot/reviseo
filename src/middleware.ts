import { defineMiddleware } from 'astro:middleware';
import { getSession } from './lib/auth';

// Routes that require authentication
const PROTECTED_ROUTES = ['/admin'];
// Routes that should NOT require authentication (login page, etc.)
const PUBLIC_ADMIN_ROUTES = ['/admin/login'];

export const onRequest = defineMiddleware(async (context, next) => {
    const { pathname } = context.url;

    // Check if route requires protection
    const isProtectedRoute = PROTECTED_ROUTES.some(route => pathname.startsWith(route));
    const isPublicAdminRoute = PUBLIC_ADMIN_ROUTES.includes(pathname);

    if (isProtectedRoute && !isPublicAdminRoute) {
        // Try to get session
        const session = await getSession(context.cookies);

        if (!session) {
            // Redirect to login if not authenticated
            return context.redirect('/admin/login');
        }

        // Add user to locals for use in pages
        context.locals.user = session.user;
        context.locals.session = session;
    }

    // If on login page and already authenticated, redirect to admin
    if (isPublicAdminRoute) {
        const session = await getSession(context.cookies);
        if (session) {
            return context.redirect('/admin');
        }
    }

    return next();
});
