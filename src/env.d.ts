/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

declare namespace App {
    interface Locals {
        user?: import('./lib/auth').AuthUser;
        authSession?: import('./lib/auth').AuthSession;
    }
}
