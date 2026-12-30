# Miga Madre Panadería — ACA Ingeniería Web (CUN)

Sitio web full-stack para una panadería de masa madre y café en línea: consulta del menú y horarios, pedidos con control transaccional de stock, reservas por franja horaria y panel de administración.

- **Asignatura / Docente:** Ingeniería Web (ACA) · Pedro Daniel Ospina Arias
- **Stack:** React + Vite + Tailwind CSS · Node.js + Express + JWT + Swagger + Jest/Supertest · PostgreSQL 16 · Bruno · Docker · GitHub Actions · AWS (Free Tier)
- **Documentos base:** [Plan detallado del equipo](./Plan_ACA_Ingenieria_Web_Equipo_Detallado.md) · [Referencia visual (Miga Madre)](./index.html) · [Guía global de agentes](./AGENTS.md)

---

## Equipo y qué hace cada integrante

| Integrante | Rol | Carpetas principales | Responsabilidades clave |
| --- | --- | --- | --- |
| **Yurany** | Documentación, QA y Coordinación | `qa/`, `docs/`, `rest/` | Configuración del repo, protección de `main`, GitHub Projects e issues, colección Bruno (16+1) y export Postman, matriz de 31 pruebas, informe PDF y coordinación del video. |
| **Caren** | Frontend | `frontend/` | SPA responsiva en React + Vite + Tailwind inspirada en `index.html`, 7 vistas + detalle de producto, modo mock, conexión Axios, validaciones cliente y pruebas `PF-01` a `PF-08`. |
| **Cristian** | Backend Core, BD y REST | `bd/`, `backend/`, `rest/` | MER (6 tablas), `schema.sql` y `seed.sql` en PostgreSQL, base Express, manejo global de errores, CRUD de productos, menú, pedidos (transacciones), horarios, Swagger `/api-docs` y pruebas unitarias `PA-01` a `PA-03`. |
| **Leonardo** | Auth, Reservas, CI/CD y Nube AWS | `backend/`, `.github/`, `docs/` | Middlewares JWT/roles *(hito hora 1:30)*, `/auth`, módulo de reservas (hora `America/Bogota`), pruebas integración `PA-04` a `PA-06`, Docker/Compose, GitHub Actions (`ci.yml`, `deploy.yml`), despliegue AWS EC2 + SSM + Budgets y diagramas/costo cero. |
- **Matriz de roles e issues:** [docs/matriz-roles.md](./docs/matriz-roles.md)
---

## Estructura de carpetas

Cada carpeta tiene su propio `AGENTS.md` con reglas y límites claros para trabajar en paralelo (tanto personas como agentes LLM):

| Carpeta | Contenido y propósito | Guía / Spec |
| --- | --- | --- |
| `frontend/` | SPA React + Vite + Tailwind (`pages`, `components`, `services`, `context`). | [AGENTS.md](./frontend/AGENTS.md) · [GUIA_FRONTEND.md](./frontend/GUIA_FRONTEND.md) |
| `backend/` | API REST Express por capas (`routes → controllers → services → repositories`), tests Jest/Supertest y `Dockerfile`. | [AGENTS.md](./backend/AGENTS.md) · [SPEC_BACKEND.md](./backend/SPEC_BACKEND.md) |
| `bd/` | Scripts PostgreSQL (`schema.sql`, `seed.sql`) y MER de las 6 tablas. | [AGENTS.md](./bd/AGENTS.md) · [SPEC_BD.md](./bd/SPEC_BD.md) |
| `rest/` | Contrato oficial de los 20 endpoints, códigos HTTP, OpenAPI y colección Bruno/Postman. | [AGENTS.md](./rest/AGENTS.md) · [SPEC_REST.md](./rest/SPEC_REST.md) |
| `qa/` | Matriz de 31 casos de prueba (`API`, `PA`, `PF`) y evidencias en `qa/capturas/`. | [AGENTS.md](./qa/AGENTS.md) |
| `docs/` | Diagramas (`MER`, `arquitectura`, `componentes`), `costo-cero.md`, matriz de roles, capturas `docs/aws/` e informe PDF. | [AGENTS.md](./docs/AGENTS.md) |
| `.github/` | Plantilla de PR y workflows de GitHub Actions (`pr-review-gate.yml`, `ci.yml`, `deploy.yml`). | [AGENTS.md](./.github/AGENTS.md) |
| `.githooks/` y `.agents/` | Hooks locales y reglas de code review que validan ramas, commits y secretos. | [code-review SKILL](./.agents/skills/code-review/SKILL.md) |

---

## Reglas de trabajo del equipo

1. **Configuración inicial (una sola vez al clonar):**
   ```bash
   git config --global user.name "Nombre Apellido"
   git config --global user.email "correo-de-tu-cuenta-github@ejemplo.com"
   node .githooks/install.mjs
   ```
2. **Flujo obligatorio en GitHub (cero push directo a `main`):**
   - Actualizar `main` (`git checkout main && git pull`) y trabajar siempre en una rama aparte. Se recomienda usar prefijo `feat/`, `fix/`, `docs/`, `ci/` o `deploy/` *(los hooks muestran un `WARNING` si falta, sin bloquearte; para agentes IA sí es obligatorio según [AGENTS.md](./AGENTS.md))*.
   - Escribir mensajes de commit claros; se recomienda prefijo `feat:`, `fix:`, `docs:`, `test:`, `ci:` o `chore:` *(aviso no bloqueante en hooks y PR)*.
   - Abrir Pull Request pequeño (ideal cada 45–60 min) usando la plantilla (vincular issue con `Closes #<numero-issue>` es opcional si aplica; el gate solo muestra un aviso).
   - Pasar el check automático (`pr-review-gate.yml` / `ci.yml`) y obtener mínimo **1 `Approve`** de otro compañero (meta de revisión: < 10 min).
3. **Participación equitativa (10% de la rúbrica):**
   - Cada integrante debe aportar mínimo **8 commits**, **2 Pull Requests propios** y **3 revisiones aprobadas** a compañeros, además de aparecer en cámara en el video (máx. 5 min).
4. **Seguridad (lo que NUNCA se sube a GitHub):**
   - Prohibido subir `.env`, `node_modules/`, `*.pem`, `*.key`, claves de AWS o `JWT_SECRET` reales. Solo se versionan archivos `.env.example`.
5. **Trabajo en paralelo sin bloqueos:**
   - [rest/SPEC_REST.md](./rest/SPEC_REST.md) es el contrato único: `frontend/` trabaja con `VITE_USE_MOCK=true` mientras se construye `backend/`.
   - En `backend/src/app.js`, cada módulo agrega solo su línea `app.use(...)` en la zona reservada.
   - Si algo se bloquea más de 30 min, se pide apoyo al grupo. **Congelamiento de código a la hora 7:30** (luego solo correcciones críticas, informe y video).

---

## Enlaces del proyecto

- **Sitio web en la nube (AWS):** http://18.225.148.84:5173
- **API en la nube (AWS):** http://18.225.148.84:3000/api *(EC2 `t3.micro`, región us-east-2, IP elástica; comprobación: `/api/salud`)*
- **Documentación Swagger:** http://18.225.148.84:3000/api-docs
- **Video de sustentación (YouTube):** *(pendiente de publicación)*
