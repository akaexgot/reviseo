import { Resend } from 'resend';
import { getSiteSettings } from './content';

const resendApiKey = process.env.RESEND_API_KEY ?? import.meta.env.RESEND_API_KEY;
const fromEmail = (process.env.RESEND_FROM_EMAIL ?? import.meta.env.RESEND_FROM_EMAIL) || 'onboarding@resend.dev';

if (!resendApiKey) {
  console.warn('RESEND_API_KEY not configured. Email functionality will be disabled.');
}

const resend = resendApiKey ? new Resend(resendApiKey) : null;

export interface EmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}

/**
 * Send an email using Resend
 */
export async function sendEmail(options: EmailOptions) {
  const { to, subject, html, text, replyTo } = options;

  if (!resend) return { success: false, error: 'Env?o no configurado.' };

  try {
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
      text,
      replyTo: replyTo,
    });

    if (error) {
      console.error('Error sending email:', error);
      throw error;
    }

    return data;
  } catch (error) {
    console.error('Failed to send email:', error);
    throw error;
  }
}

/**
 * Send contact form notification to admin
 */
export async function sendContactNotification(contact: {
  name: string;
  email: string;
  phone?: string;
  service?: string;
  message: string;
}) {
  const settings = await getSiteSettings();
  const adminEmail = settings?.contact_email || import.meta.env.ADMIN_EMAIL || 'admin@reviseo.com';

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Inter', Arial, sans-serif; background-color: #1E4D4D; color: #ffffff; margin: 0; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background: #245656; border-radius: 16px; padding: 32px; }
        .header { text-align: center; margin-bottom: 24px; }
        .logo { font-size: 32px; font-weight: bold; }
        .logo-revi { color: #ffffff; }
        .logo-seo { color: #9ACD32; }
        h1 { color: #ffffff; margin: 0 0 16px 0; font-size: 24px; }
        .field { margin-bottom: 16px; padding: 16px; background: rgba(47, 184, 168, 0.1); border-radius: 8px; border-left: 4px solid #2FB8A8; }
        .label { color: #2FB8A8; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px; }
        .value { color: #ffffff; font-size: 16px; }
        .message { background: rgba(154, 205, 50, 0.1); border-left-color: #9ACD32; }
        .footer { text-align: center; margin-top: 24px; color: rgba(255,255,255,0.6); font-size: 12px; }
        a { color: #9ACD32; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo"><span class="logo-revi">revi</span><span class="logo-seo">seo</span></div>
        </div>
        <h1>📩 Nuevo Contacto</h1>
        <div class="field">
          <div class="label">Nombre</div>
          <div class="value">${contact.name}</div>
        </div>
        <div class="field">
          <div class="label">Email</div>
          <div class="value"><a href="mailto:${contact.email}">${contact.email}</a></div>
        </div>
        ${contact.phone ? `
        <div class="field">
          <div class="label">Teléfono</div>
          <div class="value"><a href="tel:${contact.phone}">${contact.phone}</a></div>
        </div>
        ` : ''}
        ${contact.service ? `
        <div class="field">
          <div class="label">Servicio de interés</div>
          <div class="value">${contact.service}</div>
        </div>
        ` : ''}
        <div class="field message">
          <div class="label">Mensaje</div>
          <div class="value">${contact.message.replace(/\n/g, '<br>')}</div>
        </div>
        <div class="footer">
          Este email fue enviado desde el formulario de contacto de Reviseo
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: adminEmail,
    subject: `📩 Nuevo contacto: ${contact.name}`,
    html,
    replyTo: contact.email,
  });
}

/**
 * Send confirmation email to user who submitted contact form
 */
export async function sendContactConfirmation(contact: {
  name: string;
  email: string;
}) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Inter', Arial, sans-serif; background-color: #1E4D4D; color: #ffffff; margin: 0; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background: #245656; border-radius: 16px; padding: 32px; }
        .header { text-align: center; margin-bottom: 24px; }
        .logo { font-size: 32px; font-weight: bold; }
        .logo-revi { color: #ffffff; }
        .logo-seo { color: #9ACD32; }
        h1 { color: #ffffff; margin: 0 0 16px 0; font-size: 24px; }
        p { color: rgba(255,255,255,0.8); line-height: 1.6; }
        .highlight { color: #9ACD32; font-weight: bold; }
        .cta { display: inline-block; background: #9ACD32; color: #1E4D4D; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; margin-top: 16px; }
        .footer { text-align: center; margin-top: 24px; color: rgba(255,255,255,0.6); font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo"><span class="logo-revi">revi</span><span class="logo-seo">seo</span></div>
        </div>
        <h1>¡Hola ${contact.name}! 👋</h1>
        <p>
          Gracias por contactar con <span class="highlight">Reviseo</span>. Hemos recibido tu mensaje y nos pondremos en contacto contigo lo antes posible.
        </p>
        <p>
          Normalmente respondemos en menos de <span class="highlight">24 horas</span> laborables.
        </p>
        <p>
          Mientras tanto, puedes echar un vistazo a nuestros últimos proyectos:
        </p>
        <p style="text-align: center;">
          <a href="https://reviseo.es/portfolio" class="cta">Ver Portfolio →</a>
        </p>
        <div class="footer">
          © 2024 Reviseo. Hacemos que tu web funcione.
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: contact.email,
    subject: '✅ Hemos recibido tu mensaje - Reviseo',
    html,
  });
}

/**
 * Send newsletter welcome email
 */
export async function sendNewsletterWelcome(email: string) {
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Inter', Arial, sans-serif; background-color: #1E4D4D; color: #ffffff; margin: 0; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background: #245656; border-radius: 16px; padding: 32px; }
        .header { text-align: center; margin-bottom: 24px; }
        .logo { font-size: 32px; font-weight: bold; }
        .logo-revi { color: #ffffff; }
        .logo-seo { color: #9ACD32; }
        h1 { color: #ffffff; margin: 0 0 16px 0; font-size: 24px; text-align: center; }
        p { color: rgba(255,255,255,0.8); line-height: 1.6; }
        .highlight { color: #9ACD32; font-weight: bold; }
        ul { color: rgba(255,255,255,0.8); }
        li { margin-bottom: 8px; }
        .footer { text-align: center; margin-top: 24px; color: rgba(255,255,255,0.6); font-size: 12px; }
        a { color: #9ACD32; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo"><span class="logo-revi">revi</span><span class="logo-seo">seo</span></div>
        </div>
        <h1>🎉 ¡Bienvenido/a a nuestra newsletter!</h1>
        <p>
          Gracias por suscribirte a <span class="highlight">Reviseo</span>. A partir de ahora recibirás:
        </p>
        <ul>
          <li>📰 Artículos sobre desarrollo web y tendencias</li>
          <li>💡 Tips de SEO y optimización</li>
          <li>🚀 Casos de éxito de nuestros proyectos</li>
          <li>🎁 Ofertas exclusivas para suscriptores</li>
        </ul>
        <p>
          No te preocupes, no vamos a llenarte el buzón. Enviamos como máximo <span class="highlight">2 emails al mes</span>.
        </p>
        <div class="footer">
          <p>Si deseas darte de baja, haz clic <a href="#">aquí</a></p>
          <p>© 2024 Reviseo. Hacemos que tu web funcione.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  return sendEmail({
    to: email,
    subject: '🎉 ¡Bienvenido/a a la newsletter de Reviseo!',
    html,
  });
}
