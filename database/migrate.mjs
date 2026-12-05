import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import postgres from 'postgres';

const owners = [
    { email: 'joaquinrivtir@gmail.com', name: 'Joaquín', env: 'ADMIN_ACTIVATION_JOAQUIN_HASH' },
    { email: 'jpablosanval@gmail.com', name: 'Pablo', env: 'ADMIN_ACTIVATION_PABLO_HASH' },
];

const portfolio = JSON.parse(await readFile(new URL('./portfolio.json', import.meta.url), 'utf8'));
const validDigest = /^[a-f0-9]{64}$/;
const options = { max: 1, connect_timeout: 8, onnotice: () => {} };

async function provisionRole(appUrl, bootstrapUrl) {
    const target = new URL(appUrl);
    const bootstrap = new URL(bootstrapUrl);
    const role = decodeURIComponent(target.username);
    const database = decodeURIComponent(target.pathname.slice(1));
    if (role !== 'reviseo_app' || database !== 'reviseo' ||
        target.host !== bootstrap.host || target.pathname !== bootstrap.pathname) {
        throw new Error('Las conexiones de inicialización no corresponden a reviseo.');
    }

    const admin = postgres(bootstrapUrl, options);
    try {
        await admin.begin(async tx => {
            await tx`select pg_advisory_xact_lock(480512051)`;
            const [existing] = await tx`select 1 from pg_roles where rolname = ${role}`;
            if (!existing) {
                const password = decodeURIComponent(target.password);
                if (password.length < 24) throw new Error('Falta la contraseña del rol de aplicación.');
                const [query] = await tx`select format(
                    'CREATE ROLE %I LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION PASSWORD %L',
                    ${role}::text, ${password}::text
                ) as statement`;
                await tx.unsafe(query.statement);
            }
            await tx`revoke connect on database reviseo from public`;
            await tx`grant connect on database reviseo to reviseo_app`;
            await tx`alter schema public owner to reviseo_app`;
        });
    } finally {
        await admin.end();
    }
}

async function applyMigrations(sql) {
    const base = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
    const phaseOne = await readFile(new URL('./phase-one.sql', import.meta.url), 'utf8');
    const teamRoles = await readFile(new URL('./team-roles.sql', import.meta.url), 'utf8');
    const appointments = await readFile(new URL('./appointments.sql', import.meta.url), 'utf8');

    await sql.begin(async tx => {
        await tx`select pg_advisory_xact_lock(480512052)`;
        await tx`create table if not exists reviseo_migrations (version integer primary key)`;
        const [initial] = await tx`select 1 from reviseo_migrations where version = 1`;
        if (!initial) {
            await tx.unsafe(base).simple();
            await tx`insert into reviseo_migrations values (1)`;
        }

        const [planning] = await tx`select 1 from reviseo_migrations where version = 2`;
        if (!planning) {
            await tx.unsafe(phaseOne).simple();
            for (const [index, project] of portfolio.entries()) {
                await tx`insert into projects
                    (title, slug, category, description, project_url, featured_image, technologies, display_order, is_featured)
                    values (${project.title}, ${project.slug}, ${project.category}, ${project.description},
                        ${project.project_url}, ${project.featured_image}, ${tx.json(project.technologies)}, ${index + 1}, true)
                    on conflict (slug) do nothing`;
                await tx`insert into planning_projects (name, summary, phase, portfolio_slug)
                    values (${project.title}, ${project.description}, 'published', ${project.slug})
                    on conflict (portfolio_slug) do nothing`;
            }
            await tx`insert into planning_projects (name, summary, phase, portfolio_slug)
                values ('Reviseo', 'Web del estudio y panel de planificación.', 'development', 'reviseo')
                on conflict (portfolio_slug) do nothing`;
            await tx`insert into reviseo_migrations values (2)`;
        }

        const [team] = await tx`select 1 from reviseo_migrations where version = 3`;
        if (!team) {
            for (const owner of owners) {
                const digest = process.env[owner.env];
                const activation = validDigest.test(digest ?? '') ? digest : null;
                await tx`insert into admin_users (email, name, role, activation_hash, activation_expires_at)
                    values (${owner.email}, ${owner.name}, 'admin', ${activation},
                        case when ${activation}::text is not null then now() + interval '14 days' end)
                    on conflict ((lower(email))) do update
                    set activation_hash = excluded.activation_hash, activation_expires_at = excluded.activation_expires_at
                    where admin_users.password_hash is null and admin_users.activation_hash is null
                        and excluded.activation_hash is not null`;
            }
            await tx.unsafe(teamRoles).simple();
            await tx`insert into reviseo_migrations values (3)`;
        }

        const [booking] = await tx`select 1 from reviseo_migrations where version = 4`;
        if (!booking) {
            await tx.unsafe(appointments).simple();
            await tx`insert into reviseo_migrations values (4)`;
        }

        const automationHash = process.env.PLANNING_AUTOMATION_HASH;
        if (validDigest.test(automationHash ?? '')) {
            await tx`insert into planning_keys (label, token_hash)
                values ('Codex', ${automationHash}) on conflict (token_hash) do nothing`;
        }
    });
}

export async function migrate() {
    const databaseUrl = process.env.DATABASE_URL;
    const bootstrapUrl = process.env.DATABASE_BOOTSTRAP_URL;
    if (!databaseUrl) throw new Error('DATABASE_URL es necesaria para iniciar Reviseo.');
    if (bootstrapUrl && bootstrapUrl !== 'disabled') await provisionRole(databaseUrl, bootstrapUrl);
    const sql = postgres(databaseUrl, options);
    try {
        await applyMigrations(sql);
        console.log('Migraciones de Reviseo aplicadas.');
    } finally {
        await sql.end();
    }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    try {
        await migrate();
    } catch (error) {
        console.error('Falló la migración de Reviseo', error.code ?? error.name);
        process.exitCode = 1;
    }
}
