/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

interface AuthUser {
    id: string;
    email: string;
    role?: string;
}

interface AuthSession {
    user: AuthUser;
    accessToken: string;
    refreshToken: string;
}

declare namespace App {
    interface Locals {
        user?: AuthUser;
        session?: AuthSession;
    }
}

interface ImportMetaEnv {
    readonly SUPABASE_URL: string;
    readonly SUPABASE_KEY: string;
    readonly RESEND_API_KEY: string;
    readonly RESEND_FROM_EMAIL: string;
    readonly CLOUDINARY_CLOUD_NAME: string;
    readonly CLOUDINARY_API_KEY: string;
    readonly CLOUDINARY_API_SECRET: string;
    readonly ADMIN_EMAIL: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
