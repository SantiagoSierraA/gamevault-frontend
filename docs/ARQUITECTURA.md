# Arquitectura del frontend

## Principio

Una única arquitectura para ambos orígenes de datos. El recorrido es siempre el mismo:

```text
página / hook  →  contrato de servicio (src/services)  →  adaptador mock | adaptador api
```

Solo cambia el adaptador final, elegido por `NEXT_PUBLIC_DATA_SOURCE`. Páginas, hooks y componentes
no saben de dónde vienen los datos.

## Responsabilidades por carpeta

| Carpeta | Responsabilidad | No debe |
|---|---|---|
| `src/app` | Rutas, layouts, `loading.tsx`, `error.tsx`. Coordina flujos. | Hacer `fetch` directo ni importar `src/mocks`. |
| `src/components` | Presentación reutilizable con props tipadas. | Hacer solicitudes HTTP ni importar `src/mocks`. |
| `src/services` | Interfaces de dominio (`AuthService`, `CatalogService`, `CartService`, `OrderService`, `LibraryService`, `WishlistService`, `ReviewService`, …), adaptadores **api** y la fábrica que elige el adaptador. | Contener datos simulados. |
| `src/mocks` | Datos mínimos, escenarios controlados y adaptadores **mock** que implementan los mismos contratos. | Ser importado por páginas o componentes. |
| `src/types` | Modelos de dominio, DTO del backend, formularios, errores. | — |
| `src/hooks` | `useSession`, `useCart`, hooks de consulta (`useAsync`) y de interfaz. | — |
| `src/lib` | Configuración (`config`), cliente HTTP (`http`), errores (`errors`), validadores, formato, constantes compartidas (p. ej. clasificaciones). | — |
| `src/tests` | Pruebas automatizadas. | — |

## Contrato de errores

Ambos adaptadores entregan a la interfaz un único tipo `AppError`:

```ts
{ kind, status, code, message, details, requestId }
```

- El adaptador **api** lo construye desde el sobre del backend
  `{ error: { code, message, details }, request_id }`, más fallos de red y tiempo de espera.
- El adaptador **mock** lanza el mismo `AppError` en sus escenarios controlados
  (credenciales inválidas, 401, 403, 409, 422, red/500).
- La interfaz decide el mensaje según `status`/`code`, nunca según el texto técnico.

## Decisiones de integración (contrato real del backend)

- **Autenticación:** `Authorization: Bearer <JWT>` (sin cookies, 60 min, sin refresh). 401 = sesión
  ausente o inválida → volver a iniciar sesión; 403 = sin permiso o cuenta suspendida.
- **Sesión en el navegador:** el token se guarda en `sessionStorage` (se pierde al cerrar la
  pestaña; reduce su exposición) y el usuario se reconstruye con `GET /auth/me` al recargar.
- **Carrito de invitado:** `X-Cart-Token` devuelto por `POST /cart/items`, guardado en `localStorage`
  (no es una credencial). Al iniciar sesión se llama a `POST /cart/merge` y se muestra el resultado.
- **Precios:** el backend serializa `Decimal` como texto; el adaptador los convierte a número solo
  para mostrarlos. Subtotal, descuento y total siempre vienen del servidor (o del escenario mock).
- **Checkout:** `Idempotency-Key` generada una vez por intento de compra y reutilizada en reintentos.
- **Detalle de juego:** el backend identifica los juegos por `slug`; la ruta pública obligatoria
  `/juegos/[id]` usa el slug como valor del segmento.
- **Clasificaciones:** el backend no expone clasificaciones; se modelan como constantes compartidas
  en `src/lib` y se usan igual en ambos modos, sin inventar endpoints.
- **Fechas:** el backend devuelve UTC sin `Z`; se interpretan como UTC al formatear.
- **Rutas protegidas:** `/biblioteca`, `/deseados`, `/compras` y `/admin/*` esperan la sesión del
  navegador con `RoleGate`, así que sus páginas declaran `instant = false`: no se validan como
  navegación instantánea. Las partes que leen la ruta van dentro de `Suspense` para prerenderizar.
- **Foco visible:** todos los controles usan el contorno de `:focus-visible`. En Tailwind 4,
  `outline-none` anula también un `outline-*` posterior, así que no se usa en controles enfocables.
- **Imágenes:** se envían como `multipart/form-data` con el mismo cliente HTTP; el navegador fija
  el `Content-Type` con su separador.

## Módulos

| Módulo | Rama | Estado |
|---|---|---|
| 1 · Identidad y autenticación (+ infraestructura común) | `feature/modulo-1-auth` | Integrado en `develop` |
| 2 · Catálogo público | `feature/modulo-2-catalogo` | Integrado en `develop` |
| 3 · Carrito y compras | `feature/modulo-3-compras` | Integrado en `develop` |
| 4 · Biblioteca y personalización | `feature/modulo-4-biblioteca` | Integrado en `develop` |
| 5 · Administración | `feature/modulo-5-admin` | Integrado en `develop` |
| 6 · Calidad, accesibilidad e integración | `feature/modulo-6-calidad` | En desarrollo |
