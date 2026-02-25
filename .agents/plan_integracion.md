# 🚀 Plan de Integración - REVISEO Web

## Resumen General
7 bloques de trabajo organizados en 4 fases según dependencias y complejidad.

---

## 📋 FASE 1 — Ajustes Rápidos y Correcciones Visuales
> Estimación: ~2-3 horas | Sin dependencias

### 1️⃣ Fix Logo "revi seo" → "reviseo" (Header)
**Problema:** El logo muestra "revi" y "seo" con un `gap-1` entre los dos `<span>`, causando separación visual.

**Solución:**
- Eliminar el `gap-1` del `<a>` contenedor del logo en `Header.astro` (línea 24)
- Cambiar a `gap-0` o eliminarlo completamente
- Mantener los dos `<span>` separados para conservar los colores (blanco "revi" + verde "seo")
- Conservar todas las animaciones hover existentes (translate, scale, color transitions)

**Archivos a modificar:**
- `src/components/Header.astro` — línea 24: eliminar `gap-1`
- `src/pages/index.astro` — líneas 61-67: verificar que el h1 del hero también tenga el logo junto

---

### 5️⃣ Revisión página "Sobre Nosotros" 
**Problema:** Bloques demasiado separados, la página parece inacabada.

**Solución:**
- Reducir el `py-20` de la sección "Nuestra Filosofía" a `py-10` o `py-12`
- Ajustar el `pt-0 md:pt-0` de la sección de los 3 valores para subir las tarjetas
- Añadir una **sección de equipo** (podría tirar de la tabla `team_members` de Supabase)
- Añadir una **sección de timeline/historia** de la empresa
- Añadir una **sección de tecnologías** que usan  
- Mejorar la transición entre secciones con separadores visuales
- Reducir gaps entre bloques (`space-y` y padding)

**Archivos a modificar:**
- `src/pages/about.astro` — reestructurar padding/margin de las 3 secciones existentes + añadir secciones nuevas

---

### 7️⃣ Centrar contenido en página de Contacto
**Problema:** Demasiado espacio vacío, contenido no bien centrado.

**Solución:**
- Cambiar `pt-32 pb-20` por `pt-32 pb-12`
- Añadir `min-h-[calc(100vh-80px)]` al Section para centrar verticalmente
- Añadir `flex items-center` al contenedor principal para centrar verticalmente
- Reducir el `gap-16` entre columnas a `gap-10` o `gap-12`
- Opcionalmente añadir un mapa de ubicación o más datos de contacto abajo
- Añadir un FAQ mini-section debajo del formulario con preguntas frecuentes

**Archivos a modificar:**
- `src/pages/contact.astro` — ajustar paddings y hacer layout centrado  

---

### 🔧 Afinamiento General
**Revisión global de todas las páginas:**
- Verificar centrado de todos los contenidos
- Comprobar tamaños de fuente coherentes entre páginas
- Verificar que los espaciados (padding/margin) sean consistentes
- Revisar responsive en móvil/tablet
- Asegurar que animaciones no creen saltos de layout

---

## 📋 FASE 2 — Sistema de Servicios con Web en Vivo
> Estimación: ~4-5 horas | Requiere cambios en DB + Admin + Frontend

### 2️⃣ Servicios con preview en vivo (iframes)
**Concepto:** Cada servicio muestra un `<iframe>` de una web real que se puede navegar.

**Backend — Base de datos:**
- Añadir campo `preview_url` a la tabla `services` en Supabase
  ```sql
  ALTER TABLE services ADD COLUMN preview_url TEXT;
  ```

**Backend — Admin:**
- En `src/pages/admin/content/services.astro`: añadir campo "URL de preview" al formulario modal
- Enviar `preview_url` en el JSON del formulario
- Actualizar la API `src/pages/api/content/services.ts` para aceptar/guardar `preview_url`

**Frontend — Home (index.astro):**
- Reemplazar el `customHeader` actual (el círculo con "R") por un `<iframe>` dinámico
- El iframe cargará la `preview_url` del servicio
- Añadir controles de navegación (barra fake de browser arriba del iframe)
- Si no hay `preview_url`, mostrar el placeholder actual
- Aplicar `pointer-events: auto` para permitir navegación dentro del iframe
- El grid Bento se mantiene pero cada tarjeta muestra la web real

**Frontend — Services (services.astro):**
- Reemplazar los `<div>` de "Vista Previa Corporativa/Ecommerce/ERP" por `<iframe>` reales
- Obtener las URLs de Supabase vía `getServices()`
- Misma lógica: si hay `preview_url` → iframe; si no → placeholder

**Componente nuevo:**
- `src/components/ui/WebPreview.astro` — componente reutilizable que renderiza:
  - Una "barra de browser" decorativa arriba (con los 3 puntos y la URL)
  - Un `<iframe>` con la web real
  - Estilo tipo ventana de navegador

**Consideraciones:**
- Algunas webs bloquean iframes con `X-Frame-Options` — se podría mostrar un mensaje de fallback
- Limitar el tamaño del iframe para rendimiento
- `sandbox` attribute para seguridad: `sandbox="allow-scripts allow-same-origin"`

---

## 📋 FASE 3 — Portfolio Dinámico + Sección Responsive + Logos
> Estimación: ~6-8 horas | Módulos independientes

### 3️⃣ Sección "Responsive" en Home
**Concepto:** Sección que muestra un mockup de móvil con una web navegable dentro + texto editable desde admin.

**Backend:**
- Usar el sistema de `page_content` existente para guardar la descripción editable
  ```sql
  INSERT INTO page_content (page_slug, section_key, field_key, field_value) 
  VALUES ('home', 'responsive', 'description', 'Texto descriptivo...');
  INSERT INTO page_content (page_slug, section_key, field_key, field_value) 
  VALUES ('home', 'responsive', 'preview_url', 'https://...');
  ```

**Admin:**
- En el admin de contenido de la home, añadir campos para:
  - Descripción del apartado responsive
  - URL de la web a mostrar dentro del móvil

**Frontend — Home (index.astro):**  
- Nueva sección entre "Services Bento" y "Testimonials/Brands"
- Layout: 
  - **Izquierda:** Título "Diseño 100% Responsive" + descripción editable + CTA
  - **Derecha:** Mockup de iPhone/smartphone con animación de entrada desde la derecha
    - El mockup contiene un `<iframe>` con la web proporcionada
    - Animación CSS: `@keyframes slideInFromRight` con `transform: translateX(100%)`
    - Usar Intersection Observer para activar la animación al hacer scroll
- El marco del teléfono se hace con CSS puro (bordes redondeados, notch, etc.)

**Componente nuevo:**
- `src/components/ui/PhoneMockup.astro` — frame de teléfono con iframe interior

---

### 4️⃣ Portfolio Dinámico + Páginas de Proyecto + Logos en Home
**Concepto:** Portfolio conectado a Supabase con páginas individuales por proyecto.

**Backend — Base de datos:**
- Añadir campo `client_logo` a la tabla `projects` si no existe:
  ```sql
  ALTER TABLE projects ADD COLUMN client_logo TEXT;
  ALTER TABLE projects ADD COLUMN long_description TEXT;
  ALTER TABLE projects ADD COLUMN technologies TEXT; -- JSON array
  ALTER TABLE projects ADD COLUMN results TEXT; -- Descripción de resultados
  ALTER TABLE projects ADD COLUMN testimonial TEXT; -- Quote del cliente  
  ```

**Admin — projects.astro:**
- Añadir al formulario modal:
  - Upload de logotipo del cliente (`client_logo`)
  - Campo `long_description` (textarea grande o editor rich text)
  - Campo `technologies` (tags/chips)
  - Campo `results` (descripción de resultados)
  - Campo `testimonial` (testimonio del cliente)
- Actualizar la API para manejar los nuevos campos

**Frontend — Portfolio (portfolio.astro):**
- Cambiar proyectos hardcodeados por datos de Supabase (`getProjects()`)
- Ya existe la infraestructura, solo cambiar los datos estáticos por dinámicos
- Botón "Ver Proyecto" → enlaza a `/portfolio/[slug]`

**Página de detalle del proyecto — NUEVA:**
- `src/pages/portfolio/[slug].astro` — página dinámica por proyecto
- Contenido SEO-friendly con:
  - Hero con imagen del proyecto
  - Iframe de la web si tiene `project_url`
  - Logo del cliente
  - Descripción larga
  - Tecnologías usadas (chips/tags)
  - Resultados obtenidos
  - Testimonial del cliente
  - CTA al final ("¿Quieres algo así? →")
- Metadata SEO completa (title, description, og:image)
- Schema.org markup para Google (tipo WebPage/CreativeWork)

**Sección de Logos en Home:**
- Reemplazar la sección actual de scroll infinito "REVISEO ✦" por logos de clientes
- Obtener proyectos con `is_featured = true` y `client_logo` no vacío
- Mostrar los logos en el carousel infinito existente
- Si no hay logos, mantener el branding actual como fallback

---

## 📋 FASE 4 — Chatbot Interactivo
> Estimación: ~5-7 horas | Feature independiente compleja

### 6️⃣ Chatbot Flotante con Preguntas Guiadas
**Concepto:** Botón flotante que abre un chat con flujo de preguntas predefinido para recopilar info del proyecto.

**Componente nuevo — `src/components/Chatbot.astro`:**
- Botón flotante fijo en esquina inferior derecha (💬 emoji o icono)
- Animación de entrada (bounce + pulse glow)
- Panel de chat que se abre al hacer click (slide-up desde abajo)
- Diseño tipo burbuja de chat con el estilo de la web (teal/verde lima)

**Flujo de preguntas del chatbot:**
1. "¡Hola! 👋 Soy el asistente de Reviseo. ¿Cómo te llamas?"
2. "Encantado, {nombre}. ¿Cuál es tu email de contacto?"
3. "¿Tienes un número de teléfono donde contactarte?"
4. "¿Qué tipo de proyecto necesitas?" → Opciones: Web Corporativa / E-commerce / App / Sistema de Gestión / Otro
5. "¿Tienes alguna referencia o web que te guste?" → Campo de texto libre
6. "¿Cuál es tu presupuesto aproximado?" → Opciones: <1000€ / 1000-3000€ / 3000-5000€ / +5000€
7. "¿Cuándo necesitas el proyecto?" → Opciones: ASAP / 1-2 meses / 3+ meses / Sin prisa
8. "¿Algo más que quieras contarnos?" → Textarea
9. "¡Genial! Hemos recibido tu información. Te contactaremos pronto 🚀"

**Backend — Base de datos:**
- Nueva tabla `chatbot_leads`:
  ```sql
  CREATE TABLE chatbot_leads (
    id SERIAL PRIMARY KEY,
    name TEXT,
    email TEXT,
    phone TEXT,
    project_type TEXT,
    reference_urls TEXT,
    budget TEXT,
    timeline TEXT,
    additional_notes TEXT,
    status TEXT DEFAULT 'new',
    created_at TIMESTAMP DEFAULT NOW()
  );
  ```

**Backend — API:**
- `src/pages/api/chatbot.ts` — Endpoint POST para guardar la info del chatbot

**Backend — Admin:**
- `src/pages/admin/leads/chatbot.astro` — Panel para ver leads del chatbot
  - Lista con filtros por estado (Nuevo, Contactado, Cerrado)
  - Vista detalle de cada lead con toda la info bien estructurada
  - Poder cambiar estado y añadir notas

**Frontend:**
- Incluir `<Chatbot />` en el `Layout.astro` para que aparezca en todas las páginas
- Animación de la burbuja flotante (pulse cada 10 segundos para llamar atención)
- Persistir el progreso en `localStorage` para que no se pierda al navegar
- Sonido sutil opcional al recibir mensaje

---

## 📊 Resumen de Archivos

### Archivos a MODIFICAR:
| Archivo | Cambios |
|---------|---------|
| `src/components/Header.astro` | Fix logo gap |
| `src/pages/index.astro` | Servicios iframe + sección responsive + sección logos |
| `src/pages/services.astro` | Iframes de preview en cada servicio |
| `src/pages/portfolio.astro` | Datos dinámicos de Supabase |
| `src/pages/about.astro` | Reestructurar spacing + añadir secciones |
| `src/pages/contact.astro` | Centrar contenido + reducir espacio vacío |
| `src/pages/admin/content/services.astro` | Campo preview_url |
| `src/pages/admin/content/projects.astro` | Campos logo, desc. larga, etc. |
| `src/lib/supabase.ts` | Funciones para chatbot_leads |
| `src/layouts/Layout.astro` | Incluir componente Chatbot |
| `src/pages/api/content/services.ts` | Aceptar preview_url |
| `src/pages/api/content/projects.ts` | Aceptar nuevos campos |
| `tailwind.config.mjs` | Nuevas animaciones (slideInFromRight, etc.) |

### Archivos NUEVOS:
| Archivo | Propósito |
|---------|-----------|
| `src/components/ui/WebPreview.astro` | Iframe con frame de browser |
| `src/components/ui/PhoneMockup.astro` | Frame de teléfono con iframe |
| `src/components/Chatbot.astro` | Chatbot flotante completo |
| `src/pages/portfolio/[slug].astro` | Página detalle de proyecto |
| `src/pages/api/chatbot.ts` | API para guardar leads del chatbot |
| `src/pages/admin/leads/chatbot.astro` | Admin para ver leads del chatbot |

### Cambios en Base de Datos (Supabase):
1. `ALTER TABLE services ADD COLUMN preview_url TEXT;`
2. `ALTER TABLE projects ADD COLUMN client_logo TEXT;`
3. `ALTER TABLE projects ADD COLUMN long_description TEXT;`
4. `ALTER TABLE projects ADD COLUMN technologies TEXT;`
5. `ALTER TABLE projects ADD COLUMN results TEXT;`
6. `ALTER TABLE projects ADD COLUMN testimonial TEXT;`
7. `CREATE TABLE chatbot_leads (...);`
8. `INSERT INTO page_content` para sección responsive

---

## ⏱ Estimación Total
| Fase | Tiempo estimado |
|------|----------------|
| Fase 1 — Ajustes rápidos | 2-3 horas |
| Fase 2 — Servicios en vivo | 4-5 horas |
| Fase 3 — Portfolio + Responsive + Logos | 6-8 horas |
| Fase 4 — Chatbot | 5-7 horas |
| **TOTAL** | **17-23 horas** |

---

## 🎯 Orden de Ejecución Recomendado
1. ✅ Fase 1 primero (cero riesgo, mejoras inmediatas)
2. ✅ Fase 2 (preparar servicios con iframe)
3. ✅ Fase 3 (portfolio dinámico + responsive + logos)
4. ✅ Fase 4 (chatbot, lo más independiente)
