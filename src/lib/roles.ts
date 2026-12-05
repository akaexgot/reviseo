export const roles = {
    owner: { name: 'Propietario', description: 'Acceso completo y gestión de administradores.' },
    admin: { name: 'Administrador', description: 'Gestiona el panel, las claves de API, los editores y las cuentas de consulta.' },
    editor: { name: 'Editor', description: 'Edita la planificación y el portfolio, y consulta los accesos.' },
    viewer: { name: 'Consulta', description: 'Consulta la planificación y los accesos.' },
};

export type Role = keyof typeof roles;
export const isRole = (value: unknown): value is Role =>
    typeof value === 'string' && Object.hasOwn(roles, value);

export const canManageTeam = (role?: Role) => role === 'owner' || role === 'admin';
export const canEditWork = (role?: Role) => canManageTeam(role) || role === 'editor';

export function canManageAccount(actor: Role, target: Role) {
    return target !== 'owner' &&
        (actor === 'owner' || (actor === 'admin' && !canManageTeam(target)));
}
