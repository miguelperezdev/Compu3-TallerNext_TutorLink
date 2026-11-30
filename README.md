# TutorLink — Frontend

Marketplace web de tutorías universitarias (Computación en Internet 3 · 2026-2). Frontend en **Next.js 16 (App Router)** que
consume la API NestJS del repositorio `Compu3-TallerNest_TutorLink`.

**Equipo:** Miguel Pérez, Johan Suarez, Juan Sebastián Rodríguez Legarda.

## Inicio rápido
```bash
pnpm install
cp .env.example .env.local      # API_URL (Render por defecto)
pnpm dev                        # http://localhost:3000
```

| Script | Para qué |
|---|---|
| `pnpm dev` | Desarrollo (Turbopack) |
| `pnpm build` / `pnpm start` | Producción |
| `pnpm lint` / `pnpm typecheck` | ESLint / TypeScript |
| `pnpm test` / `pnpm test:cov` | Pruebas unitarias / unitarias + cobertura |
| `pnpm test:e2e` | E2E con Playwright (requiere backend y seed) |

## Pruebas

```bash
# Unitarias
pnpm test
pnpm test:cov

# E2E: backend local en 9000 con el seed cargado y frontend en 3000
pnpm exec playwright install chromium
pnpm test:e2e

# Si el frontend ya corre en otro puerto
E2E_BASE_URL=http://localhost:3001 pnpm test:e2e

# Si el admin local no usa las credenciales por defecto
ADMIN_EMAIL=admin@tutorlink.com ADMIN_PASSWORD=tutorlink01 pnpm test:e2e
```

El seed se ejecuta contra el backend local con:

```bash
curl "http://localhost:9000/tutorlink/seed?key=$SEED_KEY"
```

## Stack
Next.js 16.4 · React 19.3 · TypeScript · Tailwind CSS 4 · axios (solo servidor) · react-icons · pnpm.
Mismas decisiones del curso: Server Components por defecto, Server Actions, `proxy.ts`, `"use cache"` con tags, route groups.

## Qué incluye hoy
Landing, login/registro, shell responsive por rol (estudiante/tutor/admin), inicio del estudiante, búsqueda de tutores con filtros
y paginación, perfil de tutor con reseñas, reservas, mis tutorías, panel del tutor (resumen, perfil y reseñas) y administración
(usuarios, materias y verificación de tutores).

## Variables de entorno
| Variable | Alcance | Descripción |
|---|---|---|
| `API_URL` | Solo servidor | URL base del backend, con prefijo `/tutorlink` |
