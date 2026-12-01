# TutorLink — Frontend

Marketplace web de tutorías universitarias: un estudiante busca un tutor por materia, universidad y tarifa, reserva una sesión y
la califica cuando termina. Frontend en **Next.js 16 (App Router)** que consume la API NestJS del taller anterior.

**Taller Frontend – NextJS · Computación en Internet III · 2026-2**
Docente: Gustavo Adolfo González Medina

| | Enlace |
|---|---|
| Aplicación desplegada | https://compu3-tallernext-tutorlink.onrender.com |
| API (backend) | https://compu3-tallernest-tutorlink.onrender.com/tutorlink |
| Swagger | https://compu3-tallernest-tutorlink.onrender.com/docs |
| Repositorio del backend | https://github.com/JRLegarda/Compu3-TallerNest_TutorLink |
| Informe de funcionalidades | [`docs/Informe-TutorLink-Front.docx`](docs/Informe-TutorLink-Front.docx) |

> Render duerme los servicios sin tráfico: la primera petición puede tardar cerca de un minuto.

## Integrantes

| Nombre | GitHub |
|---|---|
| Miguel Pérez Ojeda | [@miguelperezdev](https://github.com/miguelperezdev) |
| Johan Stiven Suárez Perdomo | commits como `Jo-Ssua` |
| Juan Sebastián Rodríguez Legarda | [@JRLegarda](https://github.com/JRLegarda) |

## Capturas

| Buscar tutores | Mis tutorías |
|---|---|
| ![Buscar tutores](docs/capturas/buscar-tutores.png) | ![Mis tutorías](docs/capturas/mis-tutorias.png) |

| Panel del tutor | Administración de materias |
|---|---|
| ![Panel del tutor](docs/capturas/panel-tutor.png) | ![Materias](docs/capturas/admin-materias.png) |

## Funcionalidades por rol

| Rol | Pantallas y acciones |
|---|---|
| Visitante | Página de inicio, registro e inicio de sesión |
| Estudiante | Inicio con recomendados, búsqueda de tutores con filtros y paginación, perfil del tutor con reseñas, reserva en pasos con confirmación, mis tutorías (filtrar y cancelar) y calificación |
| Tutor | Panel con métricas y próximas sesiones, crear y editar su perfil, confirmar, completar o cancelar reservas y ver sus reseñas |
| Administrador | Usuarios (roles, desactivar y reactivar), CRUD de materias con filtros y verificación de tutores |
| Todos | Mi cuenta, **verificación en dos pasos (2FA)** y cierre de sesión |

## Stack

| Área | Tecnología |
|---|---|
| Framework | Next.js 16.4 (App Router, `cacheComponents`, `proxy.ts`), React 19.3, TypeScript |
| Estilos | Tailwind CSS 4 con tokens propios (`app/globals.css`), react-icons |
| Estado | Zustand 5 + Context API |
| Datos | Server Components y Server Actions; axios solo en el servidor |
| Pruebas | Vitest + Testing Library (unitarias) y Playwright (E2E) |
| CI/CD | GitHub Actions + Render |
| Paquetes | pnpm 10.26.1, Node 22 |

## Cómo ejecutarlo

Requisitos: Node 22 y pnpm 10.

```bash
pnpm install
cp .env.example .env.local
pnpm dev                        # http://localhost:3000
```

| Variable | Alcance | Descripción |
|---|---|---|
| `API_URL` | Solo servidor | URL base del backend con el prefijo `/tutorlink`. Por defecto apunta a Render; en local: `http://localhost:9000/tutorlink` |

### Con el backend en local

En el repositorio del backend (necesita PostgreSQL; ver su README):

```bash
npm install
docker compose up -d db
npm run m:run                   # migraciones
npm run start:dev               # http://localhost:9000
```

Luego carga los datos de prueba. **El seed borra la base antes de insertar**: úsalo solo en local o en demo.

```bash
curl "http://localhost:9000/tutorlink/seed?key=$SEED_KEY"
```

| Script | Para qué |
|---|---|
| `pnpm dev` | Desarrollo (Turbopack) |
| `pnpm build` / `pnpm start` | Compilar y ejecutar en producción |
| `pnpm lint` / `pnpm typecheck` | ESLint y TypeScript |
| `pnpm test` / `pnpm test:cov` | Unitarias / unitarias con cobertura |
| `pnpm test:e2e` | E2E con Playwright |

## Usuarios de prueba (del seed)

| Rol | Correo | Contraseña |
|---|---|---|
| Estudiante | `ana@example.com` | `Secreta123` |
| Tutor | `tutor1@example.com` | `Secreta123` |
| Tutor sin perfil | `tutor7@example.com` | `Secreta123` |
| Estudiante inactivo (para reactivar) | `daniel@example.com` | `Secreta123` |
| Administrador | el de `ADMIN_EMAIL` del backend | el de `ADMIN_PASSWORD` del backend |

## Cómo probar cada funcionalidad

1. **Registro e inicio de sesión.** En `/register` crea una cuenta (entra como estudiante). Envía el formulario vacío o con datos
   inválidos para ver los mensajes por campo. Cierra sesión desde el menú.
2. **Rutas protegidas.** Sin sesión abre `/mis-tutorias`: redirige a `/login` y, al ingresar, vuelve a esa ruta.
3. **Roles.** Como estudiante abre `/admin/usuarios`: te devuelve a tu inicio. El menú solo muestra las opciones de tu rol.
4. **Buscar tutores.** En `/tutores` filtra por materia, universidad y tarifa máxima, y navega con el paginador.
5. **Reservar.** Abre un tutor, pulsa *Reservar tutoría*, elige materia, fecha y horas, revisa el resumen y confirma.
6. **Gestionar reservas.** En `/mis-tutorias` filtra por estado. Como estudiante puedes cancelar (pide confirmación).
7. **Flujo del tutor.** Entra como `tutor1@example.com`, confirma la reserva pendiente y luego márcala como completada.
8. **Reseña.** Vuelve como estudiante, pulsa *Calificar* en la reserva completada y envía estrellas y comentario.
9. **Perfil de tutor.** En `/panel/perfil` crea o edita bio, tarifa, universidad y materias. En `/panel/resenas` revisa las reseñas.
10. **CRUD de materias (admin).** En `/admin/materias` crea, filtra, edita y elimina (pide confirmación).
11. **Usuarios (admin).** En `/admin/usuarios` cambia roles, desactiva y reactiva cuentas.
12. **Verificar tutores (admin).** En `/admin/tutores` verifica los perfiles pendientes.
13. **Verificación en dos pasos.** En `/perfil` pulsa *Configurar*, escanea el QR con Google o Microsoft Authenticator y escribe el
    código. Al volver a ingresar, el login pedirá el código. Se desactiva desde la misma pantalla.

> Si activas el 2FA en una cuenta compartida de demo, desactívalo al terminar.

## Autenticación

- El login devuelve un **JWT**. Las Server Actions lo guardan en **cookies `httpOnly`** (`sameSite=lax`, `secure` en producción,
  1 hora de vida): el JavaScript del navegador nunca lee el token.
- Cerrar sesión revoca el JWT en el backend (`POST /user/logout`) y borra las cookies.
- Si la API responde `401`, `/session-expired` limpia la sesión y lleva al login.
- Con **2FA** activo, el backend responde `Two factor code required` y el formulario pide el código TOTP.
- El parámetro `from` solo acepta rutas internas (`lib/safe-redirect.ts`), para evitar redirecciones abiertas.

## Autorización

Tres roles: `student`, `tutor` y `admin`. Un administrador los asigna en `/admin/usuarios`; los cambios se reflejan cuando ese
usuario vuelve a iniciar sesión. Se controla en varias capas:

| Capa | Qué hace |
|---|---|
| `proxy.ts` | Sin cookie de sesión, redirige al login en las rutas privadas |
| `<Protected roles={[...]}>` / `requireRole` | Cada página valida sesión y rol en el servidor |
| Server Actions | Vuelven a validar el rol (no pasan por el redireccionamiento del proxy) |
| `<RoleGate>` y menú | Muestran u ocultan elementos según el rol |
| Backend | Autoridad final: guards de JWT, rol y dueño del recurso (`401` / `403`) |

## Gestión del estado

**Zustand** para los stores y **Context API** para entregarlos al árbol de la app (`components/providers/AppStoreProvider.tsx`).

| Store | Qué guarda | Quién lo usa |
|---|---|---|
| `lib/stores/auth-store.ts` | Usuario en sesión y sus roles (nunca el token) | Menú, tarjeta de usuario, barra móvil y `<RoleGate>` |
| `lib/stores/bookings-store.ts` | Reservas, el dato principal de la app | `BookingsBoard`: lista, contadores por estado, filtro y paginación; se actualiza al confirmar, completar o cancelar |
| `lib/stores/booking-draft.ts` | Borrador de la reserva entre pasos | Formulario de reserva |

El servidor sigue siendo la fuente de verdad: consulta la API y con eso **hidrata** los stores. Los stores de sesión y reservas se
crean por árbol de React (no son globales), para no compartir datos entre usuarios durante el renderizado en servidor. El filtro y
la página viven en la URL, así se pueden compartir.

## Estructura

```text
app/            rutas: (public), (auth) y (app) con las pantallas privadas y sus Server Actions
components/     ui, form-ui, layout, providers y componentes por dominio (admin, bookings, tutors...)
lib/            clientes de la API (solo servidor), sesión, rutas, utilidades y stores
interfaces/     tipos compartidos
e2e/            pruebas Playwright
proxy.ts        primera barrera de las rutas privadas
```

Decisiones: Server Components por defecto, `"use cache"` con tags para el catálogo, `<Suspense>` para lo que depende de la sesión,
validación en cliente y servidor, mensajes de error en la propia pantalla (sin `window.alert`) y diseño adaptable a móvil.

## Pruebas

Última medición local (01/12/2026):

| Tipo | Resultado |
|---|---|
| Unitarias (Vitest) | 289 pruebas aprobadas |
| Cobertura | sentencias 98.66 % · ramas 89.88 % · funciones 98.97 % · líneas 99.06 % (mínimo 80 %) |
| E2E (Playwright) | 14 pruebas aprobadas contra backend y PostgreSQL locales con el seed |

La cobertura mide `lib/`, `components/` (sin `components/layout`) y las Server Actions; las páginas y la navegación se validan con
Playwright.

```bash
pnpm test:cov

# E2E: backend en :9000 con el seed cargado
pnpm exec playwright install chromium
ADMIN_EMAIL="<admin del backend>" ADMIN_PASSWORD="<su contraseña>" pnpm test:e2e

# Si el frontend ya está corriendo en otra URL
E2E_BASE_URL=http://localhost:3001 pnpm test:e2e
```

| Archivo E2E | Qué recorre |
|---|---|
| `reservas.spec.ts` | Protección de rutas, validación y el flujo reservar → confirmar → completar → calificar, y cancelación |
| `materias.spec.ts` | CRUD de materias con validación y confirmación al eliminar |
| `admin.spec.ts` | Usuarios, reactivación, edición de materias, verificación de tutores y vista por rol |
| `panel.spec.ts` | Panel, perfil y reseñas del tutor |
| `two-factor.spec.ts` | Activar 2FA, ingresar con código y desactivarlo (con una cuenta nueva) |

## Pipeline y despliegue

`.github/workflows/tests.yml` corre en cada push y pull request a `main`:

1. **Unit:** instalación, `typecheck`, `lint`, `build` y pruebas con cobertura (falla si baja del 80 %).
2. **E2E:** levanta PostgreSQL, descarga el backend desde su rama `main`, lo compila, carga el seed y ejecuta Playwright.
3. **Deploy:** solo en push a `main` y con los dos anteriores en verde, llama al *deploy hook* de Render
   (secreto `RENDER_DEPLOY_HOOK_URL`).

En Render el servicio necesita la variable `API_URL`. Como las E2E usan el `main` del backend, un cambio que dependa de la API
debe integrarse **primero en el backend**.

## Limitaciones conocidas

- Reservas, usuarios y materias se piden con un límite fijo (200) y se paginan en el frontend, porque la API no devuelve el total.
- El 2FA no tiene códigos de recuperación.
- La API no ofrece pagos, disponibilidad semanal ni notificaciones, que aparecían en el prototipo móvil.
