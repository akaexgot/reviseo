import { migrate } from './migrate.mjs';

try {
    await migrate();
    delete process.env.DATABASE_BOOTSTRAP_URL;
    delete process.env.ADMIN_ACTIVATION_JOAQUIN_HASH;
    delete process.env.ADMIN_ACTIVATION_PABLO_HASH;
    delete process.env.PLANNING_AUTOMATION_HASH;
    process.env.HOST ||= '0.0.0.0';
    await import('../dist/server/entry.mjs');
} catch (error) {
    console.error('No se pudo iniciar Reviseo', error.code ?? error.name);
    process.exitCode = 1;
}
