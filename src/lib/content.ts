import portfolio from '../../database/portfolio.json';
import { db } from './db';

const fields = {
    site_settings: 'site_name site_tagline contact_email contact_phone contact_whatsapp contact_address social_linkedin social_twitter social_instagram logo_url favicon_url og_image_url maintenance_mode',
    design_settings: 'color_primary color_accent color_accent_hover color_teal color_teal_light color_surface color_dark color_text_primary color_text_secondary font_primary font_headings font_size_base border_radius_sm border_radius_md border_radius_lg cursor_trail_enabled cursor_trail_color animations_enabled custom_css',
    services: 'title slug description icon features cta_text cta_url display_order is_active',
    projects: 'title slug category description full_description featured_image gallery tags client_name client_logo project_url technologies completion_date is_featured display_order is_active',
    blog_posts: 'title slug excerpt content featured_image category_id author_name author_avatar read_time meta_title meta_description is_published published_at views_count',
    testimonials: 'client_name client_company client_position client_photo testimonial_text rating project_id display_order is_active',
    team_members: 'name position bio photo email linkedin_url twitter_url display_order is_active',
    faqs: 'question answer category display_order is_active',
    contacts: 'name email phone service_interest message source_page ip_address user_agent status notes',
    site_stats: 'stat_key stat_value stat_label display_order is_active',
    media: 'filename original_name file_path file_url file_type file_size alt_text folder uploaded_by',
    client_logos: 'name logo_url website_url display_order is_active',
    chatbot_leads: 'name email phone project_type reference_urls budget timeline additional_notes status notes',
} as const;

type Table = keyof typeof fields;
type Data = Record<string, unknown>;
const jsonFields = new Set(['features', 'gallery', 'tags', 'technologies']);
const timestamped = new Set<Table>(['site_settings', 'design_settings', 'services', 'projects', 'blog_posts', 'testimonials', 'team_members', 'faqs', 'contacts', 'client_logos', 'chatbot_leads']);

function columns(table: Table, data: Data) {
    const sql = db();
    const allowed = fields[table].split(' ');
    return Object.fromEntries(allowed.filter(key => data[key] !== undefined).map(key => {
        let value = data[key];
        if (value !== null && jsonFields.has(key)) {
            value = sql.json(typeof value === 'string' ? JSON.parse(value) : value as never);
        }
        return [key, value];
    }));
}

async function insert(table: Table, data: Data) {
    const sql = db();
    const clean = columns(table, data);
    if (!Object.keys(clean).length) throw new Error('No hay campos válidos.');
    const [row] = await sql`insert into ${sql(table)} ${sql(clean as never)} returning *`;
    return row;
}

async function update(table: Table, id: number, data: Data) {
    const sql = db();
    const clean = columns(table, data);
    if (!Number.isInteger(Number(id)) || !Object.keys(clean).length) throw new Error('Datos incompletos.');
    if (timestamped.has(table)) clean.updated_at = new Date();
    const [row] = await sql`update ${sql(table)} set ${sql(clean as never)} where id = ${id} returning *`;
    if (!row) throw new Error('Registro no encontrado.');
    return row;
}

async function remove(table: Table, id: number) {
    const sql = db();
    await sql`delete from ${sql(table)} where id = ${id}`;
}

function displayOrder(table: Table, activeOnly: boolean) {
    const sql = db();
    return sql`select * from ${sql(table)} ${activeOnly ? sql`where is_active is true` : sql``} order by display_order, id`;
}

async function bySlug(table: 'projects' | 'services', slug: string, activeOnly = false) {
    const sql = db();
    const [row] = await sql`select * from ${sql(table)} where slug = ${slug} ${activeOnly ? sql`and is_active is true` : sql``}`;
    return row ?? null;
}

function settings(table: 'site_settings' | 'design_settings') {
    const sql = db();
    return sql`select * from ${sql(table)} where id = 1`.then(([row]) => row ?? null);
}

export const getSiteSettings = () => settings('site_settings');
export const updateSiteSettings = (data: Data) => update('site_settings', 1, data);
export const getDesignSettings = () => settings('design_settings');
export const updateDesignSettings = (data: Data) => update('design_settings', 1, data);

export const getServices = (activeOnly = true) => displayOrder('services', activeOnly);
export const getServiceBySlug = (slug: string) => bySlug('services', slug);
export const createService = (data: Data) => insert('services', data);
export const updateService = (id: number, data: Data) => update('services', id, data);
export const deleteService = (id: number) => remove('services', id);

export const defaultProjects = portfolio;
export const getProjects = (activeOnly = true) => displayOrder('projects', activeOnly);
export const getProjectBySlug = (slug: string) => bySlug('projects', slug, true);
export const createProject = (data: Data) => insert('projects', data);
export const updateProject = (id: number, data: Data) => update('projects', id, data);
export const deleteProject = (id: number) => remove('projects', id);

export function getBlogPosts(publishedOnly = true) {
    const sql = db();
    return sql`select p.*, case when c.id is not null then json_build_object('id', c.id, 'name', c.name, 'slug', c.slug, 'color', c.color) end as category
        from blog_posts p left join blog_categories c on c.id = p.category_id
        ${publishedOnly ? sql`where p.is_published is true` : sql``} order by p.created_at desc`;
}

export async function getBlogPostBySlug(slug: string) {
    const sql = db();
    const [row] = await sql`select p.*, case when c.id is not null then json_build_object('id', c.id, 'name', c.name, 'slug', c.slug, 'color', c.color) end as category
        from blog_posts p left join blog_categories c on c.id = p.category_id where p.slug = ${slug} and p.is_published is true`;
    return row ?? null;
}

export const createBlogPost = (data: Data) => insert('blog_posts', data);
export const updateBlogPost = (id: number, data: Data) => update('blog_posts', id, data);
export const deleteBlogPost = (id: number) => remove('blog_posts', id);

export function getBlogCategories() {
    return db()`select * from blog_categories order by name`;
}

export function getTestimonials(activeOnly = true) {
    const sql = db();
    return sql`select t.*, case when p.id is not null then json_build_object('id', p.id, 'title', p.title, 'slug', p.slug) end as project
        from testimonials t left join projects p on p.id = t.project_id
        ${activeOnly ? sql`where t.is_active is true` : sql``} order by t.display_order, t.id`;
}

export const createTestimonial = (data: Data) => insert('testimonials', data);
export const updateTestimonial = (id: number, data: Data) => update('testimonials', id, data);
export const deleteTestimonial = (id: number) => remove('testimonials', id);
export const getTeamMembers = (activeOnly = true) => displayOrder('team_members', activeOnly);
export const createTeamMember = (data: Data) => insert('team_members', data);
export const updateTeamMember = (id: number, data: Data) => update('team_members', id, data);
export const deleteTeamMember = (id: number) => remove('team_members', id);
export const getFaqs = (activeOnly = true) => displayOrder('faqs', activeOnly);
export const createFaq = (data: Data) => insert('faqs', data);
export const updateFaq = (id: number, data: Data) => update('faqs', id, data);
export const deleteFaq = (id: number) => remove('faqs', id);

export const getContacts = (limit = 100) => db()`select * from contacts order by created_at desc limit ${limit}`;
export const createContact = (data: Data) => insert('contacts', data);
export const updateContactStatus = (id: number, status: string, notes?: string) => update('contacts', id, { status, notes });

export function getNewsletterSubscribers() {
    return db()`select * from newsletter_subscribers where is_active is true order by subscribed_at desc`;
}

export async function subscribeToNewsletter(email: string) {
    const [row] = await db()`insert into newsletter_subscribers (email) values (${email})
        on conflict (email) do update set is_active = true, subscribed_at = now(), unsubscribed_at = null returning *`;
    return row;
}

export async function unsubscribeFromNewsletter(email: string) {
    const [row] = await db()`update newsletter_subscribers set is_active = false, unsubscribed_at = now() where email = ${email} returning *`;
    return row;
}

export const getSiteStats = () => displayOrder('site_stats', true);
export const updateSiteStat = (id: number, data: Data) => update('site_stats', id, data);

export async function getPageContent(pageSlug: string) {
    const rows = await db()`select section_key, field_key, field_value from page_content where page_slug = ${pageSlug}`;
    const content: Record<string, Record<string, string>> = {};
    for (const row of rows) {
        content[row.section_key] ??= {};
        content[row.section_key][row.field_key] = row.field_value;
    }
    return content;
}

export async function updatePageContent(page: string, section: string, field: string, value: string) {
    const [row] = await db()`insert into page_content (page_slug, section_key, field_key, field_value) values (${page}, ${section}, ${field}, ${value})
        on conflict (page_slug, section_key, field_key) do update set field_value = excluded.field_value, updated_at = now() returning *`;
    return row;
}

export function getMedia(folder?: string) {
    const sql = db();
    return sql`select * from media ${folder ? sql`where folder = ${folder}` : sql``} order by created_at desc`;
}
export const createMedia = (data: Data) => insert('media', data);
export const deleteMedia = (id: number) => remove('media', id);
export const getClientLogos = (activeOnly = true) => displayOrder('client_logos', activeOnly);
export const createClientLogo = (data: Data) => insert('client_logos', data);
export const updateClientLogo = (id: number, data: Data) => update('client_logos', id, data);
export const deleteClientLogo = (id: number) => remove('client_logos', id);

export const getChatbotLeads = () => db()`select * from chatbot_leads order by created_at desc`;
export const createChatbotLead = (data: Data) => insert('chatbot_leads', data);
export const updateChatbotLeadStatus = (id: number, status: string, notes?: string) => update('chatbot_leads', id, { status, notes });
export const deleteChatbotLead = (id: number) => remove('chatbot_leads', id);

export async function getDashboardStats() {
    const [row] = await db()`select
        (select count(*)::int from services) as services,
        (select count(*)::int from projects) as projects,
        (select count(*)::int from blog_posts) as posts,
        (select count(*)::int from contacts where status = 'new') as contacts,
        (select count(*)::int from newsletter_subscribers where is_active is true) as subscribers`;
    return row;
}
