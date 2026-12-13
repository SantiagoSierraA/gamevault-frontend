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
- **Acciones:** "Agregar al carrito" en tarjetas y detalle (Módulo 3).

### Modo mock

- 12 juegos tomados del seed del backend, 10 categorías y 8 reseñas.
- Ofertas con ventana relativa a la fecha de siembra: 3 vigentes (Crimson Vanguard −20 %,
  Iron Circuit −25 %, Nightfall Drift −40 %), 1 vencida (Silver Horizon) y 1 futura (Glass Kingdom);
  solo las vigentes cambian el precio. "Restablecer datos" vuelve a anclar las ventanas.
- Portadas y capturas: ilustraciones SVG propias en `public/mock`.
- El escenario "Listas vacías" vacía el catálogo y las reseñas. "Falla de red" y "Error 500"
  muestran el error con opción de reintentar.

## Módulo 3 · Carrito y compras (`CartService`, `OrderService`)

### Carrito

Funciona como invitado (cabecera `X-Cart-Token`) o con sesión (el carrito sale del JWT). Un JWT
presente pero inválido responde `401`; no se trata como invitado.

| Operación | Endpoint | Datos | Respuesta | Errores que representa la interfaz |
|---|---|---|---|---|
| `getCart` | `GET /cart` | `X-Cart-Token` opcional | `200 CartRead {items, subtotal, discount_total, total, cart_token}`; nunca crea un carrito | `401` · red / `5xx` con reintento |
| `addItem` | `POST /cart/items` | `{game_id}` | `201 CartRead`; no duplica; un invitado sin token recibe `cart_token` | `404` juego inexistente o fuera de venta |
| `removeItem` | `DELETE /cart/items/{game_id}` | — | `200 CartRead` | `401` · `422` |
| `clear` | `DELETE /cart` | — | `204` sin cuerpo | `401` · `422` |
| `merge` | `POST /cart/merge` | `Authorization: Bearer` + `X-Cart-Token` | `200 CartRead` de la cuenta | `401` · `403` |

### Compras

Todas las operaciones exigen sesión.

| Operación | Endpoint | Datos | Respuesta | Errores que representa la interfaz |
|---|---|---|---|---|
| `checkout` | `POST /orders/checkout` | cabecera `Idempotency-Key` | `201 OrderDetail` en estado `paid`; misma clave → misma orden | `409` juego ya comprado o fuera de venta · `422` carrito vacío o sin clave · `401` · `403` |
| `listOrders` | `GET /orders` | `page`, `size` | `200 OrderPage`, la más nueva primero | `401` · `403` · `422` |
| `getOrder` | `GET /orders/{order_code}` | `order_code` (`GV-YYYYMMDD-XXXXXXXX`) | `200 OrderDetail` con precios congelados | `404` orden inexistente o de otra persona |

### Decisiones de la interfaz

- **El servidor manda:** precios, ofertas, subtotal, descuentos y total se muestran tal como los
  entrega cada respuesta (`CartRead`, `OrderDetail`). La interfaz no suma ni descuenta nada.
- **Token de invitado:** se guarda en `localStorage` (`gv:cart-token`) para conservar el carrito
  entre recargas y pestañas. No identifica a la persona ni da acceso a su cuenta. Si el backend
  entrega un `cart_token` nuevo (por ejemplo, porque el anterior ya no existía), se reemplaza.
- **Fusión:** al pasar de invitado a una cuenta con un token guardado se llama a `POST /cart/merge`
  y se informa el carrito resultante. La regla sin duplicados es del backend. Si la fusión falla,
  el token se conserva y se ofrece reintentar. El backend no filtra juegos ya comprados al fusionar:
  eso lo valida el checkout (`409`).
- **Confirmación simulada:** revisión previa, estado de procesamiento y botón deshabilitado más un
  guard contra doble clic. No hay pasarela de pago ni se piden datos de pago.
- **Idempotencia:** se genera una `Idempotency-Key` (UUID) por intento de compra.
  - Tras un resultado incierto (red, tiempo de espera o `5xx`) se reintenta con la **misma** clave,
    así el servidor devuelve la misma orden y no cobra dos veces.
  - Tras un rechazo definitivo (`409`, `422`) se descarta la clave y se recarga el carrito.
  - Si cambia el contenido del carrito, se usa una clave nueva.
- **Compra exitosa:** se muestran el código, la fecha, los juegos y los montos devueltos por el
  servidor. La boleta se genera en segundo plano: `receipt_sent_at` puede llegar vacío al principio.
- **Rutas:** `/compras/[id]` lleva el `order_code`. `/compras` y su detalle usan `RoleGate` solo
  como protección visual; la autorización real es del backend (`401`, y `404` para órdenes ajenas).
- **Fechas:** el backend entrega fechas UTC sin zona. Se interpretan como UTC y se muestran en la
  hora local.

### Modo mock

- Carritos de invitado por token y carritos por cuenta, con las mismas reglas que `cart_service`.
- 3 pedidos de demostración: 2 de `maria.torres@example.com` (Crimson Vanguard + Glass Kingdom,
  y Frostwood Tales) y 1 del administrador (Copper Skies). Los juegos comprados forman la
  biblioteca de cada cuenta: agregar uno de ellos y confirmar demuestra el `409`.
- El checkout recalcula precios con la oferta vigente, crea la orden `paid`, vacía el carrito y
  responde la misma orden si se repite la `Idempotency-Key`.
- Escenarios: "Listas vacías" vacía el carrito y el historial; "Falla de red" y "Error 500"
  muestran los errores recuperables; "Sesión expirada" responde `401` en las operaciones con sesión.
- Es una simulación local: no demuestra cobros, persistencia ni seguridad reales.

## Módulo 4 · Biblioteca y personalización (`LibraryService`, `WishlistService`, `ReviewService`)

Todas las operaciones exigen sesión: `401` sin sesión válida y `403` si la cuenta está suspendida.
La lectura pública de reseñas sigue en `CatalogService.listReviews`.

| Operación | Endpoint | Datos | Respuesta | Errores que representa la interfaz |
|---|---|---|---|---|
| `getLibrary` | `GET /me/library` | — | `200 LibraryItemRead[] {game_id, title, slug, platform, acquired_at, order_code}`, la compra más reciente primero | `401` · `403` · red / `5xx` con reintento |
| `getWishlist` | `GET /me/wishlist` | — | `200 WishlistItemRead[]` con precios vigentes; solo juegos a la venta, el más reciente primero | `401` · `403` · red / `5xx` con reintento |
| `add` | `POST /me/wishlist/{game_id}` | — | `201 WishlistItemRead` | `404` juego fuera de venta · `409` ya estaba en la lista |
| `remove` | `DELETE /me/wishlist/{game_id}` | — | `204` sin cuerpo | `404` no estaba en la lista |
| `createReview` | `POST /games/{game_id}/reviews` | `{rating: 1-5, comment?: ≤ 2000}` | `201 ReviewRead` | `403` sin el juego en la biblioteca · `409` reseña ya publicada · `404` · `422` |

### Decisiones de la interfaz

- **Biblioteca:** `/biblioteca` muestra los juegos comprados con su fecha y el pedido de origen.
  Sin juegos ofrece ir al catálogo. El backend no entrega portada en esta respuesta.
- **Deseados con respuesta inmediata:** el corazón cambia al instante y se reconcilia con el servicio.
  - Si el servidor confirma, se usa el ítem que devolvió (con su precio vigente).
  - Un `409` al agregar o un `404` al quitar significan que el cambio ya estaba hecho: se recarga la lista.
  - Cualquier otro error revierte el cambio y muestra el motivo junto al botón.
- **Sin sesión:** el botón de deseados y el formulario de reseña explican que hace falta iniciar
  sesión y llevan al login con regreso a la página actual.
- **Evidencia de compra:** el formulario de reseña solo aparece si la biblioteca contiene el juego.
  Si no, se explica por qué. Es una restricción visual: el servidor vuelve a validar la propiedad.
- **Rechazos del servidor:** si el backend rechaza la reseña (`403`, `409` u otra regla), se muestra
  su mensaje, se conservan el puntaje y el comentario, y los errores `422` se asignan a su campo.
- **Rutas:** `/biblioteca` y `/deseados` usan `RoleGate` solo como protección visual.

### Modo mock

- La biblioteca se arma con los pedidos pagados de la cuenta: María tiene Crimson Vanguard,
  Glass Kingdom y Frostwood Tales.
- María parte con 2 juegos en deseados (Iron Circuit, con oferta, y Silver Horizon) y 1 en el
  carrito (Nightfall Drift).
- María ya reseñó Crimson Vanguard y Glass Kingdom (`409`). Puede reseñar Frostwood Tales (`201`),
  y cualquier juego que no compró responde `403`.
- Escenarios: "Listas vacías" vacía biblioteca y deseados; "Falla de red", "Error 500" y
  "Sesión expirada" muestran los errores recuperables y el `401`.

## Módulo 5 · Administración (`AdminService`)

Todas las operaciones exigen sesión de administrador: `401` sin sesión y `403` con otro rol.
Los borrados de juegos y categorías son lógicos (`deleted_at`) y se pueden restaurar.

| Operación | Endpoint | Datos | Respuesta | Errores que representa la interfaz |
|---|---|---|---|---|
| `listGames` | `GET /admin/games?q&page&size` | `size ≤ 100` | `200 Page<AdminGameListItem>` con inactivos y eliminados, el más nuevo primero | `401` · `403` · red / `5xx` con reintento |
| `getGame` | `GET /admin/games/{id}` | — | `200 AdminGameRead` con categorías e imágenes | `404` |
| `createGame` | `POST /admin/games` | `GameCreate {title, slug, platform, base_price > 0, …, category_ids}` | `201 AdminGameRead` | `422` por campo · `422` slug repetido o categorías inválidas |
| `updateGame` | `PATCH /admin/games/{id}` | parcial, admite `is_active` | `200 AdminGameRead` | `404` · `422` |
| `deleteGame` / `restoreGame` | `DELETE /admin/games/{id}` · `POST …/restore` | — | `204` · `200` | `404` |
| `uploadGameImage` | `POST /admin/games/{id}/images` | multipart `file`, `is_cover` | `201 GameImageRead` | `422` si no es imagen · `404` |
| `deleteGameImage` | `DELETE /admin/games/{id}/images/{image_id}` | — | `204` | `404` |
| `listCategories` | `GET /admin/categories` | — | `200 AdminCategoryRead[]` incluidas las eliminadas, por nombre | `401` · `403` |
| `createCategory` / `updateCategory` | `POST /admin/categories` · `PATCH …/{id}` | `{name ≤ 100, slug ≤ 120, description ≤ 500}` | `201` · `200` | `422` nombre o slug repetido · `404` |
| `deleteCategory` / `restoreCategory` | `DELETE /admin/categories/{id}` · `POST …/restore` | — | `204` · `200` | `404` |
| `listUsers` | `GET /admin/users?role&is_suspended&page&size` | — | `200 Page<AdminUserRead>`, la cuenta más nueva primero | `401` · `403` |
| `suspendUser` / `reactivateUser` | `PATCH /admin/users/{id}/suspend` · `…/reactivate` | `{reason: 1-500}` al suspender | `200 AdminUserRead` | `409` suspender la propia cuenta · `404` · `422` |
| `getPopularity` | `GET /admin/stats/popularity?from&to&limit` | `limit 1-100` (10) | `200 {date_from, date_to, top_wishlisted, top_purchased}` | `422` |

### Decisiones de la interfaz

- **Área propia:** `/admin` tiene su layout y navegación (panel, juegos, categorías,
  clasificaciones, usuarios y estadísticas). `RoleGate` es solo protección visual: el backend
  responde `403` a cualquier otro rol y la interfaz muestra ese mensaje.
- **Panel:** los indicadores salen de los `total` y rankings del servidor; no se recalculan en el cliente.
- **Juegos:** listado paginado con búsqueda en la URL. Eliminar pide confirmación y restaurar es directo.
  - El formulario aplica las reglas de `GameCreate` antes de enviar y sugiere el slug a partir del título.
  - Los `422` del servidor se asignan a su campo; el slug repetido llega sin campo y se muestra en el slug.
- **Imágenes:** se suben después de crear el juego. Se valida tipo y tamaño (≤ 5 MB) y se previsualiza
  antes de enviar. Con `fetch` no hay avance de subida, así que el progreso es indeterminado.
- **Categorías:** crear, editar, eliminar y restaurar en la misma página. Nombres y slugs repetidos se
  marcan en su campo.
- **Clasificaciones:** solo consulta. El backend no las modela; se muestran las constantes de `src/lib`.
- **Usuarios:** filtros de estado y rol en la URL. Suspender pide motivo y confirmación; el resultado
  y el `409` de la propia cuenta vienen del servidor.
- **Estadísticas:** período y cantidad en la URL. El día de término se envía hasta `23:59:59` y se
  muestra el período que devuelve el servidor.
- **Ofertas:** fuera del alcance de este módulo.

### Modo mock

- Usa la cuenta `admin@gamevault.ucn.cl` / `ChangeMe123!`; con María cualquier operación responde `403`.
- Aplica las mismas reglas del backend: slugs con formato y únicos, precio > 0, categorías existentes,
  borrado lógico, `409` al suspenderse a sí mismo y popularidad por pedidos pagados y deseados.
- Las imágenes subidas usan una URL local del navegador: solo se ven en la misma pestaña.
- La cuenta `suspendido@example.com` parte suspendida.
