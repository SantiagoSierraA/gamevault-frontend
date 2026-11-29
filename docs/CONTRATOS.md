# Contratos de servicio

Cada operación se consume a través de un contrato tipado de `src/services` que implementan el
adaptador **api** (FastAPI) y el adaptador **mock** (`src/mocks/adapters`). Los errores llegan a la
interfaz como `AppError` (`status`, `code`, `message`, `details`, `requestId`, `retryAfterSeconds`).

Referencia: documentación del backend en `http://localhost:8000/docs` y su código en
`app/routers` / `app/schemas`.

## Módulo 1 · Identidad (`AuthService`)

Todos los endpoints `/auth/*` tienen un límite de 5 solicitudes por minuto por IP y por endpoint
(`429` con `Retry-After: 60`).

| Operación | Endpoint | Datos requeridos | Respuesta | Errores que representa la interfaz |
|---|---|---|---|---|
| `register` | `POST /auth/register` | `email`, `password` (8–128, letras y números, ≤ 72 bytes), `full_name` (1–255) | `201 {message}` — idéntica exista o no la cuenta | `422` campos inválidos (se muestran por campo) · `429` |
| `verify` | `POST /auth/verify` | `email`, `code` (6 dígitos; vence a los 15 min) | `200 {message}` | `401` código incorrecto, vencido o cuenta ya verificada (genérico) · `429` cuenta bloqueada 30 min tras 5 fallos (`Retry-After` = segundos restantes) |
| `resendVerification` | `POST /auth/resend-verification` | `email` | `200 {message}` — siempre igual; espera de 60 s entre reenvíos | `422` · `429` |
| `login` | `POST /auth/login` | `email`, `password` | `200 {access_token, token_type, user}` | `401` credenciales inválidas o cuenta sin verificar · `403` cuenta suspendida · `422` · `429` |
| `logout` | `POST /auth/logout` | `Authorization: Bearer` | `200 {message}` — idempotente | `401` sin token · `429` |
| `me` | `GET /auth/me` | `Authorization: Bearer` | `200 UserRead {id, email, full_name, role, is_verified, created_at}` | `401` token ausente, vencido o revocado · `403` cuenta suspendida |

### Decisiones de la interfaz

- **Sesión:** el JWT se guarda en `sessionStorage` y se valida con `me()` al recargar. Un `401` en
  cualquier operación autenticada cierra la sesión y ofrece volver a iniciarla conservando la ruta
  actual (`/login?next=…`). Un `403` en `me()` indica cuenta suspendida.
- **401 frente a 403:** `401` = falta sesión o venció (volver a iniciar sesión); `403` = la sesión
  existe pero no tiene permiso o la cuenta está suspendida.
- **Verificación:** la expiración (15 min) y la espera de reenvío (60 s) se calculan desde el último
  envío registrado en la pestaña; el bloqueo usa el `Retry-After` que entrega el servidor. El conteo
  de intentos que se muestra es orientativo: el que decide es el servidor.
- **Roles:** la navegación y `RoleGate` ocultan o bloquean visualmente lo que no corresponde al rol;
  la autorización real de cada operación la aplica el backend.

### Modo mock

- Cuentas: `admin@gamevault.ucn.cl` / `ChangeMe123!` (admin), `maria.torres@example.com` /
  `Password123!` (usuario activo), `suspendido@example.com` / `Password123!` (suspendida),
  `pendiente@example.com` / `Password123!` (sin verificar).
- Código de verificación simulado: `246810`.
- Escenarios controlados (barra superior en modo mock): normal, listas vacías, falla de red,
  error 500, sesión expirada (401) y respuesta lenta.

## Módulo 2 · Catálogo público (`CatalogService`)

Endpoints públicos: no requieren token y la interfaz nunca lo adjunta.

| Operación | Endpoint | Datos | Respuesta | Errores que representa la interfaz |
|---|---|---|---|---|
| `listGames` | `GET /games` | `q`, `categories` (repetible), `platform`, `price_min`, `price_max`, `on_offer`, `min_rating` (1–5), `sort`, `page` (≥ 1), `size` (1–100) | `200 GamePage {items, page, size, total, pages}`; `pages = 0` sin resultados | `422` filtros inválidos · red / `5xx` con reintento |
| `getGame` | `GET /games/{slug}` | `slug` | `200 GameDetail` (imágenes, categorías, `rating_average`, `rating_count`) | `404` juego inexistente o inactivo |
| `listReviews` | `GET /games/{slug}/reviews` | `page`, `size` | `200 ReviewPage`, más nuevas primero | `404` · `422` |
| `listCategories` | `GET /categories` | — | `200 CategoryRead[]` | red / `5xx` |

Orden (`sort`): `title_asc`, `title_desc`, `price_asc`, `price_desc`, `release_date_asc`,
`release_date_desc`, `popularity_asc`, `popularity_desc`.

### Decisiones de la interfaz

- **Precios:** `base_price` y `final_price` llegan como string decimal y se muestran tal cual,
  solo con formato CLP. `final_price` ya trae aplicada la oferta vigente; la interfaz no recalcula
  descuentos ni totales.
- **Ruta `/juegos/[id]`:** el segmento lleva el **slug**, porque el backend identifica el detalle por slug.
- **URL como fuente de verdad:** los filtros viven en la URL (`q`, `categoria`, `plataforma`,
  `precio_min`, `precio_max`, `oferta=1`, `valoracion`, `orden`, `pagina`), así una búsqueda se puede
  compartir, recargar o recorrer con atrás y adelante. Los valores manipulados se descartan, y un rango
  de precios invertido se explica en pantalla sin consultar al servidor.
- **Plataformas:** el backend guarda la plataforma como texto libre y no expone una lista, así que
  el filtro ofrece las plataformas del catálogo como constante local (`PLATFORMS`).
- **Clasificaciones por edad:** el backend no las modela. Son constantes locales (`TE`, `+14`, `+18`)
  asignadas por slug en `src/lib/classifications.ts` y se presentan como dato referencial. No se
  inventaron endpoints.
- **Imágenes:** las rutas relativas (`/media/...`, modo desarrollo del backend) se resuelven contra
  `NEXT_PUBLIC_API_BASE_URL`. Si una imagen falta o no carga, se muestra un respaldo accesible.
- **Reseñas:** solo lectura en este módulo. Los comentarios se muestran como texto plano (sin HTML).
- **Acciones:** "Agregar al carrito" aparece deshabilitado con su motivo hasta el Módulo 3.

### Modo mock

- 12 juegos tomados del seed del backend, 10 categorías y 8 reseñas.
- Ofertas con ventana relativa a la fecha de siembra: 3 vigentes (Crimson Vanguard −20 %,
  Iron Circuit −25 %, Nightfall Drift −40 %), 1 vencida (Silver Horizon) y 1 futura (Glass Kingdom);
  solo las vigentes cambian el precio. "Restablecer datos" vuelve a anclar las ventanas.
- Portadas y capturas: ilustraciones SVG propias en `public/mock`.
- El escenario "Listas vacías" vacía el catálogo y las reseñas. "Falla de red" y "Error 500"
  muestran el error con opción de reintentar.
