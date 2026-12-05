# Reviseo

Web pública de Reviseo y espacio privado de planificación para Joaquín y Pablo. La aplicación usa Astro y una base privada PostgreSQL.

## Desarrollo

Instala Node.js 24 y proporciona `DATABASE_URL` para una base local de desarrollo vacía. Ejecuta las migraciones y arranca Astro.

```sh
npm ci
npm run db:migrate
npm run dev
```

Para probar el servidor de producción en local, configura `REVISEO_ORIGIN` con tu origen local, por ejemplo `http://localhost:3000`, y ejecuta `npm run build` seguido de `npm run start`. Las migraciones son versionadas y se ejecutan también al arrancar.

## Producción

El proyecto `Reviseo` de Coolify aloja la aplicación y PostgreSQL en `production`. La aplicación se construye con el `Dockerfile` y escucha en el puerto interno 3000. El rol `reviseo_app` administra los objetos de la base `reviseo` sin permisos para crear bases o roles. `DATABASE_URL` se configura como secreto de ejecución.

Para una instalación nueva, `DATABASE_BOOTSTRAP_URL` permite crear el rol inicial y concederle acceso a la base. Retira su valor después de confirmar el primer arranque. Usa `/api/health` para comprobar que la aplicación conecta con PostgreSQL.

El panel está en `/admin/planning`. Las cuentas se activan desde `/admin/activate` usando códigos entregados por un canal privado. Una vez activadas, cada persona inicia sesión con su propia contraseña. Las claves de la API se crean y revocan desde el panel.

## API de planificación

Usa `Authorization: Bearer <clave>`. `GET /api/planning` devuelve proyectos, tareas y responsables. `POST /api/planning` crea o actualiza un proyecto o una tarea con datos JSON.

- Proyecto. Envía `kind: "project"`, `name`, `summary` y `phase`. Fases disponibles: `idea`, `design`, `development`, `testing` y `published`.
- Tarea. Envía `kind: "task"`, `project_id`, `title`, `description`, `assignee_id`, `due_date` en formato AAAA-MM-DD y `state`. Estados disponibles: `idea`, `pending`, `working`, `blocked` y `done`.
- Edición. Incluye `id` y la `revision` devuelta para el registro. Si otra persona lo cambió, vuelve a leerlo tras la respuesta HTTP 409.

Los códigos de arranque y las claves nunca deben incluirse en commits. En la instalación de Joaquín, `python scripts/copiar-codigo.py joaquin` o `python scripts/copiar-codigo.py pablo` copia al portapapeles el código guardado en su Administrador de credenciales de Windows.
