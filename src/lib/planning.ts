import { randomBytes } from 'node:crypto';
import { digest } from './auth';
import { db } from './db';

export const phases = {
    idea: 'Idea', design: 'Diseño', development: 'Desarrollo', testing: 'Pruebas', published: 'Publicado',
};

export const states = {
    idea: 'Ideas', pending: 'Pendientes', working: 'En curso', blocked: 'Bloqueadas', done: 'Hechas',
};

export type Phase = keyof typeof phases;
export type State = keyof typeof states;
type Input = Record<string, unknown>;
type Project = { id: string; name: string; summary: string; phase: Phase; revision: number };
type Owner = { id: number; name: string };
type Task = {
    id: string; project_id: string; title: string; description: string; assignee_id: number | null;
    assignee_name?: string | null;
    due_date: string | null; state: State; revision: number; updated_by: string;
};

const uuidPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;

export class PlanningError extends Error {
    constructor(message: string, public readonly status = 400) {
        super(message);
    }
}

function text(value: unknown, max: number, label: string, required = false) {
    if (value === undefined || value === null) value = '';
    if (typeof value !== 'string' || value.length > max || (required && !value.trim())) {
        throw new PlanningError(label);
    }
    return value.trim();
}

function id(value: unknown) {
    if (typeof value !== 'string' || !uuidPattern.test(value)) throw new PlanningError('Selecciona un registro válido.');
    return value;
}

function revisionNumber(value: unknown) {
    const number = Number(value);
    if (!Number.isSafeInteger(number) || number < 1) throw new PlanningError('La versión del registro es obligatoria.');
    return number;
}

function option<T extends object>(value: unknown, choices: T, error: string): keyof T & string {
    if (typeof value !== 'string' || !Object.hasOwn(choices, value)) throw new PlanningError(error);
    return value as keyof T & string;
}

function dueDate(value: unknown) {
    if (!value) return null;
    if (typeof value !== 'string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) {
        throw new PlanningError('Elige una fecha válida.');
    }
    const parsed = new Date(value + 'T12:00:00Z');
    if (!Number.isFinite(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== value) {
        throw new PlanningError('Elige una fecha válida.');
    }
    return value;
}

export async function getPlanning() {
    const sql = db();
    const [projects, owners, tasks] = await Promise.all([
        sql<Project[]>`select id, name, summary, phase, revision from planning_projects order by name`,
        sql<Owner[]>`select id, coalesce(name, email) as name from admin_users where is_active is true
            and role in ('owner', 'admin', 'editor') order by name`,
        sql<Task[]>`select t.id, t.project_id, t.title, t.description, t.assignee_id, t.due_date::text, t.state, t.revision,
            t.updated_by, coalesce(u.name, u.email) as assignee_name
            from planning_tasks t left join admin_users u on t.assignee_id = u.id
            order by t.due_date nulls last, t.created_at desc`,
    ]);
    return { projects, owners, tasks };
}

async function saveProject(data: Input) {
    const name = text(data.name, 120, 'Escribe el nombre del proyecto.', true);
    const summary = text(data.summary, 1000, 'El resumen admite hasta 1.000 caracteres.');
    const phase = option(data.phase || 'idea', phases, 'Selecciona una fase válida.');
    const sql = db();
    if (!data.id) {
        const [project] = await sql<Project[]>`insert into planning_projects (name, summary, phase)
            values (${name}, ${summary}, ${phase}) returning id, name, summary, phase, revision`;
        return project;
    }

    const [project] = await sql<Project[]>`update planning_projects set name = ${name}, summary = ${summary}, phase = ${phase},
        revision = revision + 1, updated_at = now() where id = ${id(data.id)} and revision = ${revisionNumber(data.revision)}
        returning id, name, summary, phase, revision`;
    if (!project) throw new PlanningError('El proyecto cambió en otra sesión. Recarga la página.', 409);
    return project;
}

async function saveTask(data: Input, actor: string) {
    const sql = db();
    const title = text(data.title, 150, 'Escribe el título de la tarea.', true);
    const description = text(data.description, 3000, 'La descripción admite hasta 3.000 caracteres.');
    const state = option(data.state || 'pending', states, 'Selecciona un estado válido.');
    const projectId = id(data.project_id);
    const due = dueDate(data.due_date);
    const assignee = data.assignee_id === '' || data.assignee_id === null || data.assignee_id === undefined
        ? null : Number(data.assignee_id);

    if (assignee !== null) {
        if (!Number.isSafeInteger(assignee) || assignee < 1) throw new PlanningError('Elige una persona válida.');
        const [user] = await sql`select id from admin_users where id = ${assignee} and (
            (is_active is true and role in ('owner', 'admin', 'editor')) or exists (
                select 1 from planning_tasks where id = ${data.id ? id(data.id) : null} and assignee_id = ${assignee}
            )
        )`;
        if (!user) throw new PlanningError('Elige una persona válida.');
    }

    const [project] = await sql`select id from planning_projects where id = ${projectId}`;
    if (!project) throw new PlanningError('Selecciona un proyecto válido.');
    if (!data.id) {
        const [task] = await sql<Task[]>`insert into planning_tasks
            (project_id, title, description, assignee_id, due_date, state, created_by, updated_by)
            values (${projectId}, ${title}, ${description}, ${assignee}, ${due}, ${state}, ${actor}, ${actor})
            returning id, project_id, title, description, assignee_id, due_date::text, state, revision, updated_by`;
        return task;
    }

    const [task] = await sql<Task[]>`update planning_tasks set project_id = ${projectId}, title = ${title},
        description = ${description}, assignee_id = ${assignee}, due_date = ${due}, state = ${state}, updated_by = ${actor},
        revision = revision + 1, updated_at = now() where id = ${id(data.id)} and revision = ${revisionNumber(data.revision)}
        returning id, project_id, title, description, assignee_id, due_date::text, state, revision, updated_by`;
    if (!task) throw new PlanningError('La tarea cambió en otra sesión. Recarga la página.', 409);
    return task;
}

export function savePlanning(data: Input, actor: string) {
    if (data.kind === 'project') return saveProject(data);
    if (data.kind === 'task') return saveTask(data, actor);
    throw new PlanningError('Elige proyecto o tarea.');
}

export async function planningActor(authorization: string | null) {
    const token = authorization?.match(/^Bearer (rvp_[A-Za-z0-9_-]{43})$/)?.[1];
    if (!token) return null;
    const [key] = await db()`select label from planning_keys where token_hash = ${digest(token)} and revoked_at is null`;
    return key ? 'API · ' + key.label : null;
}

export function listPlanningKeys() {
    return db()`select id, label, created_at, revoked_at from planning_keys order by created_at desc`;
}

export async function createPlanningKey(value: unknown) {
    const label = text(value, 80, 'Escribe el nombre de la clave.', true);
    const token = 'rvp_' + randomBytes(32).toString('base64url');
    await db()`insert into planning_keys (label, token_hash) values (${label}, ${digest(token)})`;
    return token;
}

export async function revokePlanningKey(value: unknown) {
    await db()`update planning_keys set revoked_at = now() where id = ${id(value)} and revoked_at is null`;
}
