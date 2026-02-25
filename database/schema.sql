-- =============================================
-- REVISEO CMS - DATABASE SCHEMA
-- Compatible con PostgreSQL / MySQL
-- =============================================

-- Tabla de configuración global del sitio
CREATE TABLE site_settings (
    id INT PRIMARY KEY DEFAULT 1,
    site_name VARCHAR(100) DEFAULT 'Reviseo',
    site_tagline VARCHAR(255),
    contact_email VARCHAR(255),
    contact_phone VARCHAR(50),
    contact_whatsapp VARCHAR(50),
    contact_address TEXT,
    social_linkedin VARCHAR(255),
    social_twitter VARCHAR(255),
    social_instagram VARCHAR(255),
    logo_url VARCHAR(500),
    favicon_url VARCHAR(500),
    og_image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de diseño/tema
CREATE TABLE design_settings (
    id INT PRIMARY KEY DEFAULT 1,
    -- Colores
    color_primary VARCHAR(7) DEFAULT '#2A6B6B',
    color_accent VARCHAR(7) DEFAULT '#9ACD32',
    color_accent_hover VARCHAR(7) DEFAULT '#7CB02A',
    color_teal VARCHAR(7) DEFAULT '#2FB8A8',
    color_teal_light VARCHAR(7) DEFAULT '#3DD4C0',
    color_surface VARCHAR(7) DEFAULT '#245656',
    color_dark VARCHAR(7) DEFAULT '#1E4D4D',
    color_text_primary VARCHAR(7) DEFAULT '#FFFFFF',
    color_text_secondary VARCHAR(9) DEFAULT '#FFFFFF99',
    -- Tipografías
    font_primary VARCHAR(100) DEFAULT 'Inter',
    font_headings VARCHAR(100) DEFAULT 'Inter',
    font_size_base INT DEFAULT 16,
    -- Bordes
    border_radius_sm INT DEFAULT 8,
    border_radius_md INT DEFAULT 16,
    border_radius_lg INT DEFAULT 24,
    -- Efectos
    cursor_trail_enabled BOOLEAN DEFAULT TRUE,
    cursor_trail_color VARCHAR(7) DEFAULT '#9ACD32',
    animations_enabled BOOLEAN DEFAULT TRUE,
    -- Custom CSS
    custom_css TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Contenido de páginas (textos editables)
CREATE TABLE page_content (
    id SERIAL PRIMARY KEY,
    page_slug VARCHAR(50) NOT NULL,
    section_key VARCHAR(100) NOT NULL,
    field_key VARCHAR(100) NOT NULL,
    field_value TEXT,
    field_type VARCHAR(20) DEFAULT 'text', -- text, textarea, html, image, json
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(page_slug, section_key, field_key)
);

-- Servicios
CREATE TABLE services (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    slug VARCHAR(200) UNIQUE NOT NULL,
    description TEXT,
    icon VARCHAR(50), -- nombre del icono o SVG
    features JSON, -- array de características
    cta_text VARCHAR(100) DEFAULT 'Solicitar Presupuesto',
    cta_url VARCHAR(255) DEFAULT '/contact',
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Proyectos del Portfolio
CREATE TABLE projects (
    id SERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    slug VARCHAR(200) UNIQUE NOT NULL,
    category VARCHAR(100),
    description TEXT,
    full_description TEXT,
    featured_image VARCHAR(500),
    gallery JSON, -- array de URLs de imágenes
    tags JSON, -- array de tags
    client_name VARCHAR(200),
    project_url VARCHAR(500),
    technologies JSON,
    completion_date DATE,
    is_featured BOOLEAN DEFAULT FALSE,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Categorías del Blog
CREATE TABLE blog_categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    color VARCHAR(7),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Posts del Blog
CREATE TABLE blog_posts (
    id SERIAL PRIMARY KEY,
    title VARCHAR(300) NOT NULL,
    slug VARCHAR(300) UNIQUE NOT NULL,
    excerpt TEXT,
    content TEXT,
    featured_image VARCHAR(500),
    category_id INT REFERENCES blog_categories(id),
    author_name VARCHAR(100) DEFAULT 'Equipo Reviseo',
    author_avatar VARCHAR(500),
    read_time INT DEFAULT 5, -- minutos
    meta_title VARCHAR(200),
    meta_description VARCHAR(500),
    is_published BOOLEAN DEFAULT FALSE,
    published_at TIMESTAMP,
    views_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Testimonios
CREATE TABLE testimonials (
    id SERIAL PRIMARY KEY,
    client_name VARCHAR(200) NOT NULL,
    client_company VARCHAR(200),
    client_position VARCHAR(100),
    client_photo VARCHAR(500),
    testimonial_text TEXT NOT NULL,
    rating INT DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
    project_id INT REFERENCES projects(id),
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Miembros del Equipo
CREATE TABLE team_members (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    position VARCHAR(100),
    bio TEXT,
    photo VARCHAR(500),
    email VARCHAR(255),
    linkedin_url VARCHAR(500),
    twitter_url VARCHAR(500),
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Logos de Clientes
CREATE TABLE client_logos (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    logo_url VARCHAR(500) NOT NULL,
    website_url VARCHAR(500),
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- FAQs
CREATE TABLE faqs (
    id SERIAL PRIMARY KEY,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    category VARCHAR(100),
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Contactos / Leads (formularios recibidos)
CREATE TABLE contacts (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    service_interest VARCHAR(100),
    message TEXT,
    source_page VARCHAR(100) DEFAULT 'contact',
    ip_address VARCHAR(45),
    user_agent TEXT,
    status VARCHAR(20) DEFAULT 'new', -- new, contacted, converted, archived
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Suscriptores Newsletter
CREATE TABLE newsletter_subscribers (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    subscribed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    unsubscribed_at TIMESTAMP
);

-- Estadísticas del sitio
CREATE TABLE site_stats (
    id SERIAL PRIMARY KEY,
    stat_key VARCHAR(50) NOT NULL,
    stat_value VARCHAR(50) NOT NULL,
    stat_label VARCHAR(100) NOT NULL,
    display_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE
);

-- Media / Archivos subidos
CREATE TABLE media (
    id SERIAL PRIMARY KEY,
    filename VARCHAR(255) NOT NULL,
    original_name VARCHAR(255),
    file_path VARCHAR(500) NOT NULL,
    file_url VARCHAR(500) NOT NULL,
    file_type VARCHAR(50),
    file_size INT,
    alt_text VARCHAR(255),
    folder VARCHAR(100) DEFAULT 'general',
    uploaded_by VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Usuarios del Admin
CREATE TABLE admin_users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(200),
    role VARCHAR(20) DEFAULT 'editor', -- admin, editor
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- DATOS INICIALES
-- =============================================

-- Configuración inicial del sitio
INSERT INTO site_settings (id, site_name, site_tagline, contact_email) 
VALUES (1, 'Reviseo', 'Hacemos que tu web funcione', 'hola@reviseo.com');

-- Diseño inicial
INSERT INTO design_settings (id) VALUES (1);

-- Estadísticas iniciales
INSERT INTO site_stats (stat_key, stat_value, stat_label, display_order) VALUES
('projects', '+50', 'Proyectos Entregados', 1),
('satisfaction', '99%', 'Clientes Satisfechos', 2),
('monitoring', '24/7', 'Monitoreo de Sistemas', 3),
('countries', '3', 'Países', 4);

-- Servicios iniciales
INSERT INTO services (title, slug, description, icon, features, display_order) VALUES
('Webs Corporativas', 'webs-corporativas', 'Diseño premium que transmite autoridad. Perfectas para agencias, consultoras y startups.', 'globe', '["Diseño UI/UX Premium", "Optimización SEO On-Page", "Copywriting persuasivo"]', 1),
('Tiendas Online', 'tiendas-online', 'Tu negocio abierto las 24 horas. Experiencias de compra que maximizan tus ventas.', 'shopping-cart', '["Pasarelas de pago seguras", "Gestión de stock automática", "Dashboards de análisis"]', 2),
('Sistemas de Gestión', 'sistemas-gestion', 'Automatiza lo aburrido. Software a medida para gestionar inventarios, clientes y contabilidad.', 'chart', '["Acceso en la nube", "Roles y permisos", "API Integrations"]', 3);

-- Contenido inicial de páginas
INSERT INTO page_content (page_slug, section_key, field_key, field_value, field_type) VALUES
-- Home
('home', 'hero', 'badge', 'Hacemos que tu web funcione', 'text'),
('home', 'hero', 'title', 'reviseo', 'text'),
('home', 'hero', 'subtitle', 'Creamos experiencias web de alto rendimiento. Diseño obsesivo, código limpio y resultados medibles.', 'textarea'),
('home', 'hero', 'cta_primary', 'Empezar proyecto', 'text'),
('home', 'hero', 'cta_secondary', 'Ver trabajos', 'text'),
('home', 'cta', 'title', '¿Listo para empezar?', 'text'),
('home', 'cta', 'description', 'Dejemos de hablar y empecemos a construir.', 'textarea'),
('home', 'cta', 'button_text', 'Lanzar Proyecto 🚀', 'text'),
-- About
('about', 'hero', 'title_line1', 'Más que código,', 'text'),
('about', 'hero', 'title_line2', 'construimos confianza.', 'text'),
('about', 'hero', 'description', 'Somos un equipo especializado, ágil y obsesionado con la calidad.', 'textarea'),
-- Contact
('contact', 'hero', 'badge', 'Habla con nosotros', 'text'),
('contact', 'hero', 'title', 'Empezamos a construir.', 'text'),
('contact', 'hero', 'description', '¿Tienes una idea en mente? Cuéntanos tu proyecto.', 'textarea');

-- Categorías de blog iniciales
INSERT INTO blog_categories (name, slug, color) VALUES
('Desarrollo Web', 'desarrollo-web', '#2FB8A8'),
('SEO', 'seo', '#9ACD32'),
('E-commerce', 'ecommerce', '#7CB02A');
