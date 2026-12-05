import { getProjects } from './content';

export function publicWebsite(value: unknown): URL | null {
    if (typeof value !== 'string' || value.length > 500) return null;
    try {
        const url = new URL(value.trim());
        const host = url.hostname;
        if (url.protocol !== 'https:' || url.username || url.password || url.port ||
            !/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+(?:[a-z]{2,}|xn--[a-z0-9-]+)$/i.test(host) ||
            /(?:^|\.)(localhost|local|internal|test|invalid|example|onion)$/i.test(host) ||
            host === 'reviseo.es' || host === 'www.reviseo.es') return null;
        return url;
    } catch {
        return null;
    }
}

export async function publishedPortfolio() {
    const rows = await getProjects();
    return rows.flatMap(row => {
        const website = publicWebsite(row.project_url);
        if (!website) return [];
        return [{
            slug: String(row.slug),
            title: String(row.title),
            category: String(row.category ?? ''),
            url: website.href,
            origin: website.origin,
        }];
    });
}
