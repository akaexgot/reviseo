const monitoredSites = new Map([
    ['laeseprod.com', 'https://api.laeseprod.reviseo.es'],
    ['slccuts.es', 'https://api.slccuts.reviseo.es'],
    ['uvegas.es', 'https://api.uvegas.reviseo.es'],
    ['videomarketingsevilla.com', 'https://api.videomarketingsevilla.reviseo.es'],
]);

const checkInterval = 60_000;
type Status = { color: 'green' | 'orange' | 'red' | 'gray'; label: string };
const recentChecks = new Map<string, { expiresAt: number; status: Promise<Status> }>();

async function responds(url: URL, alternateOrigin?: string, protectedPage = false) {
    const allowedOrigins = [url.origin, alternateOrigin];
    const signal = AbortSignal.timeout(3000);
    try {
        for (let redirects = 0; redirects <= 2; redirects++) {
            const response = await fetch(url, { signal, redirect: 'manual' });
            const location = response.headers.get('location');
            await response.body?.cancel();
            if (response.ok || (protectedPage && response.status === 401)) return true;
            if (response.status < 300 || response.status >= 400 || !location) return false;
            const target = new URL(location, url);
            if (target.username || target.password || !allowedOrigins.includes(target.origin)) return false;
            url = target;
        }
    } catch {
        return false;
    }
    return false;
}

async function checkProject(host: string, api: string): Promise<Status> {
    const website = new URL(`https://${host}/`);
    const alternateOrigin = `https://www.${host}`;
    const [webUp, apiUp, adminUp] = await Promise.all([
        responds(website, alternateOrigin),
        responds(new URL('/storage/v1/status', api)),
        responds(new URL('/admin', website), alternateOrigin, true),
    ]);

    if (!webUp) return { color: 'red', label: 'Web inaccesible' };
    if (!apiUp && !adminUp) return { color: 'orange', label: 'API y admin con incidencia' };
    if (!apiUp) return { color: 'orange', label: 'API con incidencia' };
    if (!adminUp) return { color: 'orange', label: 'Admin con incidencia' };
    return { color: 'green', label: 'Operativo' };
}

export async function projectAccess(website: URL) {
    const admin = new URL('/admin', website).href;
    // Keep probes on managed domains. Portfolio URLs may belong to third parties.
    const host = website.hostname.replace(/^www\./, '');
    const api = monitoredSites.get(host);
    if (!api) {
        const status: Status = { color: 'gray', label: 'Sin monitorizar' };
        return { admin, api, status };
    }

    const now = Date.now();
    let check = recentChecks.get(host);
    if (!check || check.expiresAt <= now) {
        check = { expiresAt: now + checkInterval, status: checkProject(host, api) };
        recentChecks.set(host, check);
    }
    return { admin, api, status: await check.status };
}
