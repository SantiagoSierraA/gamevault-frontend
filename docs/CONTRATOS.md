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
