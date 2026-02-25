import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.SUPABASE_URL;
const supabaseKey = import.meta.env.SUPABASE_KEY;

if (!supabaseUrl || !supabaseKey) {
    throw new Error('❌ Supabase credentials missing! Add SUPABASE_URL and SUPABASE_KEY to .env file');
}

export const supabase = createClient(supabaseUrl, supabaseKey);

// =============================================
// Helper Functions
// =============================================

// Site Settings
export async function getSiteSettings() {
    const { data, error } = await supabase
        .from('site_settings')
        .select('*')
        .single();

    if (error) {
        console.error('Error fetching site settings:', error);
        return null;
    }
    return data;
}

export async function updateSiteSettings(settings: Record<string, any>) {
    const { data, error } = await supabase
        .from('site_settings')
        .update({ ...settings, updated_at: new Date().toISOString() })
        .eq('id', 1)
        .select()
        .single();

    if (error) throw error;
    return data;
}

// Design Settings
export async function getDesignSettings() {
    const { data, error } = await supabase
        .from('design_settings')
        .select('*')
        .single();

    if (error) {
        console.error('Error fetching design settings:', error);
        return null;
    }
    return data;
}

export async function updateDesignSettings(settings: Record<string, any>) {
    const { data, error } = await supabase
        .from('design_settings')
        .update({ ...settings, updated_at: new Date().toISOString() })
        .eq('id', 1)
        .select()
        .single();

    if (error) throw error;
    return data;
}

// Services
export async function getServices(activeOnly = true) {
    let query = supabase
        .from('services')
        .select('*')
        .order('display_order', { ascending: true });

    if (activeOnly) {
        query = query.eq('is_active', true);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
}

export async function getServiceBySlug(slug: string) {
    const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('slug', slug)
        .single();

    if (error) throw error;
    return data;
}

export async function createService(service: Record<string, any>) {
    const { data, error } = await supabase
        .from('services')
        .insert(service)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function updateService(id: number, service: Record<string, any>) {
    const { data, error } = await supabase
        .from('services')
        .update({ ...service, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function deleteService(id: number) {
    const { error } = await supabase
        .from('services')
        .delete()
        .eq('id', id);

    if (error) throw error;
}

// Projects
export async function getProjects(activeOnly = true) {
    let query = supabase
        .from('projects')
        .select('*')
        .order('display_order', { ascending: true });

    if (activeOnly) {
        query = query.eq('is_active', true);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
}

export async function getProjectBySlug(slug: string) {
    const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('slug', slug)
        .single();

    if (error) throw error;
    return data;
}

export async function createProject(project: Record<string, any>) {
    const { data, error } = await supabase
        .from('projects')
        .insert(project)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function updateProject(id: number, project: Record<string, any>) {
    const { data, error } = await supabase
        .from('projects')
        .update({ ...project, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function deleteProject(id: number) {
    const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', id);

    if (error) throw error;
}

// Blog Posts
export async function getBlogPosts(publishedOnly = true) {
    let query = supabase
        .from('blog_posts')
        .select(`
      *,
      category:blog_categories(id, name, slug, color)
    `)
        .order('created_at', { ascending: false });

    if (publishedOnly) {
        query = query.eq('is_published', true);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
}

export async function getBlogPostBySlug(slug: string) {
    const { data, error } = await supabase
        .from('blog_posts')
        .select(`
      *,
      category:blog_categories(id, name, slug, color)
    `)
        .eq('slug', slug)
        .single();

    if (error) throw error;
    return data;
}

export async function createBlogPost(post: Record<string, any>) {
    const { data, error } = await supabase
        .from('blog_posts')
        .insert(post)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function updateBlogPost(id: number, post: Record<string, any>) {
    const { data, error } = await supabase
        .from('blog_posts')
        .update({ ...post, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function deleteBlogPost(id: number) {
    const { error } = await supabase
        .from('blog_posts')
        .delete()
        .eq('id', id);

    if (error) throw error;
}

// Blog Categories
export async function getBlogCategories() {
    const { data, error } = await supabase
        .from('blog_categories')
        .select('*')
        .order('name', { ascending: true });

    if (error) throw error;
    return data;
}

// Testimonials
export async function getTestimonials(activeOnly = true) {
    let query = supabase
        .from('testimonials')
        .select(`
      *,
      project:projects(id, title, slug)
    `)
        .order('display_order', { ascending: true });

    if (activeOnly) {
        query = query.eq('is_active', true);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
}

export async function createTestimonial(testimonial: Record<string, any>) {
    const { data, error } = await supabase
        .from('testimonials')
        .insert(testimonial)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function updateTestimonial(id: number, testimonial: Record<string, any>) {
    const { data, error } = await supabase
        .from('testimonials')
        .update(testimonial)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function deleteTestimonial(id: number) {
    const { error } = await supabase
        .from('testimonials')
        .delete()
        .eq('id', id);

    if (error) throw error;
}

// Team Members
export async function getTeamMembers(activeOnly = true) {
    let query = supabase
        .from('team_members')
        .select('*')
        .order('display_order', { ascending: true });

    if (activeOnly) {
        query = query.eq('is_active', true);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
}

export async function createTeamMember(member: Record<string, any>) {
    const { data, error } = await supabase
        .from('team_members')
        .insert(member)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function updateTeamMember(id: number, member: Record<string, any>) {
    const { data, error } = await supabase
        .from('team_members')
        .update(member)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function deleteTeamMember(id: number) {
    const { error } = await supabase
        .from('team_members')
        .delete()
        .eq('id', id);

    if (error) throw error;
}

// FAQs
export async function getFaqs(activeOnly = true) {
    let query = supabase
        .from('faqs')
        .select('*')
        .order('display_order', { ascending: true });

    if (activeOnly) {
        query = query.eq('is_active', true);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
}

export async function createFaq(faq: Record<string, any>) {
    const { data, error } = await supabase
        .from('faqs')
        .insert(faq)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function updateFaq(id: number, faq: Record<string, any>) {
    const { data, error } = await supabase
        .from('faqs')
        .update(faq)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function deleteFaq(id: number) {
    const { error } = await supabase
        .from('faqs')
        .delete()
        .eq('id', id);

    if (error) throw error;
}

// Contacts / Leads
export async function getContacts() {
    const { data, error } = await supabase
        .from('contacts')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
}

export async function createContact(contact: Record<string, any>) {
    const { data, error } = await supabase
        .from('contacts')
        .insert(contact)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function updateContactStatus(id: number, status: string, notes?: string) {
    const { data, error } = await supabase
        .from('contacts')
        .update({
            status,
            notes,
            updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
}

// Newsletter
export async function getNewsletterSubscribers() {
    const { data, error } = await supabase
        .from('newsletter_subscribers')
        .select('*')
        .eq('is_active', true)
        .order('subscribed_at', { ascending: false });

    if (error) throw error;
    return data;
}

export async function subscribeToNewsletter(email: string) {
    const { data, error } = await supabase
        .from('newsletter_subscribers')
        .upsert({
            email,
            is_active: true,
            subscribed_at: new Date().toISOString()
        })
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function unsubscribeFromNewsletter(email: string) {
    const { data, error } = await supabase
        .from('newsletter_subscribers')
        .update({
            is_active: false,
            unsubscribed_at: new Date().toISOString()
        })
        .eq('email', email)
        .select()
        .single();

    if (error) throw error;
    return data;
}

// Site Stats
export async function getSiteStats() {
    const { data, error } = await supabase
        .from('site_stats')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true });

    if (error) throw error;
    return data;
}

export async function updateSiteStat(id: number, stat: Record<string, any>) {
    const { data, error } = await supabase
        .from('site_stats')
        .update(stat)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
}

// Page Content
export async function getPageContent(pageSlug: string) {
    const { data, error } = await supabase
        .from('page_content')
        .select('*')
        .eq('page_slug', pageSlug);

    if (error) throw error;

    // Transform to a more usable format
    const content: Record<string, Record<string, string>> = {};
    data?.forEach((item: any) => {
        if (!content[item.section_key]) {
            content[item.section_key] = {};
        }
        content[item.section_key][item.field_key] = item.field_value;
    });

    return content;
}

export async function updatePageContent(
    pageSlug: string,
    sectionKey: string,
    fieldKey: string,
    fieldValue: string
) {
    const { data, error } = await supabase
        .from('page_content')
        .upsert({
            page_slug: pageSlug,
            section_key: sectionKey,
            field_key: fieldKey,
            field_value: fieldValue,
            updated_at: new Date().toISOString()
        }, {
            onConflict: 'page_slug,section_key,field_key'
        })
        .select()
        .single();

    if (error) throw error;
    return data;
}

// Media
export async function getMedia(folder?: string) {
    let query = supabase
        .from('media')
        .select('*')
        .order('created_at', { ascending: false });

    if (folder) {
        query = query.eq('folder', folder);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
}

export async function createMedia(media: Record<string, any>) {
    const { data, error } = await supabase
        .from('media')
        .insert(media)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function deleteMedia(id: number) {
    const { error } = await supabase
        .from('media')
        .delete()
        .eq('id', id);

    if (error) throw error;
}

// Client Logos
export async function getClientLogos(activeOnly = true) {
    let query = supabase
        .from('client_logos')
        .select('*')
        .order('display_order', { ascending: true });

    if (activeOnly) {
        query = query.eq('is_active', true);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
}

export async function createClientLogo(logo: Record<string, any>) {
    const { data, error } = await supabase
        .from('client_logos')
        .insert(logo)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function updateClientLogo(id: number, logo: Record<string, any>) {
    const { data, error } = await supabase
        .from('client_logos')
        .update(logo)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function deleteClientLogo(id: number) {
    const { error } = await supabase
        .from('client_logos')
        .delete()
        .eq('id', id);

    if (error) throw error;
}

// Chatbot Leads
export async function getChatbotLeads() {
    const { data, error } = await supabase
        .from('chatbot_leads')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
}

export async function createChatbotLead(lead: Record<string, any>) {
    const { data, error } = await supabase
        .from('chatbot_leads')
        .insert(lead)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function updateChatbotLeadStatus(id: number, status: string, notes?: string) {
    const updateData: Record<string, any> = {
        status,
        updated_at: new Date().toISOString()
    };
    if (notes !== undefined) updateData.notes = notes;

    const { data, error } = await supabase
        .from('chatbot_leads')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function deleteChatbotLead(id: number) {
    const { error } = await supabase
        .from('chatbot_leads')
        .delete()
        .eq('id', id);

    if (error) throw error;
}
