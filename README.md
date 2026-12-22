# GameVault — Tienda digital de videojuegos (frontend)

**GameVault** es el frontend de una tienda digital de videojuegos: catálogo con búsqueda y filtros, detalle de
cada juego con reseñas, carrito, compras, biblioteca, lista de deseados y un área de administración con gestión
de juegos, usuarios y estadísticas de popularidad.

Es una aplicación **Next.js 16 (App Router)** con **React 19**, **TypeScript** y **Tailwind CSS 4** que consume la
API REST de un backend **FastAPI**. Puede ejecutarse en dos modos:

| Modo | Variable | Qué hace |
|---|---|---|
| **mock** | `NEXT_PUBLIC_DATA_SOURCE=mock` | Usa los datos y escenarios de `src/mocks`. No necesita el backend. |
| **api** | `NEXT_PUBLIC_DATA_SOURCE=api` | Consume el backend FastAPI real en `NEXT_PUBLIC_API_BASE_URL`. |

> El modo **mock** sirve para mostrar la experiencia de usuario. **No** acredita autenticación
> real, autorización, seguridad, reglas de negocio ni persistencia: eso solo lo demuestra el modo
> **api** contra FastAPI. La interfaz muestra siempre qué modo está activo.

![Página de inicio de GameVault](docs/capturas/inicio.png)

| Catálogo con filtros | Detalle de un juego |
|---|---|
| ![Catálogo](docs/capturas/catalogo.png) | ![Detalle de juego](docs/capturas/detalle-juego.png) |
| **Carrito** | **Biblioteca** |
| ![Carrito](docs/capturas/carrito.png) | ![Biblioteca](docs/capturas/biblioteca.png) |
| **Panel de administración** | **Estadísticas de popularidad** |
| ![Panel de administración](docs/capturas/admin-panel.png) | ![Estadísticas](docs/capturas/admin-estadisticas.png) |

<p align="center"><img src="docs/capturas/movil-catalogo.png" alt="Catálogo en móvil" width="300"></p>

> Las capturas se tomaron en modo mock, con los datos de ejemplo de `src/mocks`. Los juegos son ficticios y sus
> portadas e imágenes se hicieron con fotos de [Unsplash](https://unsplash.com), usadas bajo la
> [Licencia Unsplash](https://unsplash.com/license) (detalle en [`public/mock/CREDITOS.md`](public/mock/CREDITOS.md)).

## Funcionalidades

- **Catálogo** con búsqueda, filtros combinables guardados en la URL (categoría, plataforma, precio) y orden.
- **Detalle de juego** con galería, precio y oferta vigente, ficha técnica y reseñas de quienes lo compraron.
- **Carrito** de invitado que se fusiona con el de la cuenta al iniciar sesión, con totales y descuentos.
- **Compras, biblioteca y deseados** por usuario, con historial de pedidos y su detalle.
- **Cuentas:** registro con validación, verificación por código, inicio de sesión y rutas protegidas por rol.
- **Administración:** gestión de juegos (con vista previa de imagen), categorías, clasificaciones, usuarios con
  suspensión confirmada y estadísticas de popularidad por período.
- **Errores controlados:** en modo mock, un selector de *Escenario* simula sesión expirada, falla de red y
  error 500 con reintento.
- **Accesibilidad:** navegación completa con teclado, foco visible, diálogos que atrapan el foco y diseño
  adaptable de 375 px a 1440 px.

## Tecnologías y versiones

| Pieza | Versión | Propósito |
|---|---|---|
| Node.js | **24.22.1** | Entorno de ejecución (fijado en `.nvmrc` y `engines`). |
| npm | **12.2.1** | Gestor de paquetes (fijado en `engines`; `.npmrc` usa `engine-strict`). |
| Next.js | 16.4.6 | Framework con **App Router** (`src/app`). |
| React / React DOM | **19.3.1** | Biblioteca de interfaz. |
| TypeScript | 5.x | Tipado estricto (`strict: true`). |
| Tailwind CSS | 4.3.3 | Estilos (con `@tailwindcss/turbopack`). |
| ESLint + eslint-config-next | 9.x / 16.4.6 | Lint (`npm run lint`). |
| Fetch API | nativa | Cliente HTTP único (sin Axios), centralizado en `src/lib/http`. |

### Dependencias adicionales y su propósito

| Dependencia | Propósito |
|---|---|
| `vitest` | Ejecutor de pruebas automatizadas (`npm run test`). |
| `@vitejs/plugin-react` | Soporte de JSX/React para las pruebas en Vitest. |
| `jsdom` | Simula el DOM del navegador en las pruebas. |
| `@testing-library/react`, `@testing-library/dom` | Renderizar y consultar componentes en las pruebas como lo haría una persona. |
| `@testing-library/user-event` | Simular interacción real (teclado, clics) en las pruebas. |
| `@testing-library/jest-dom` | Comprobaciones legibles sobre el DOM (`toBeInTheDocument`, etc.). |
| `husky` | Hooks de Git versionados (pre-commit y commit-msg). |
| `@commitlint/cli`, `@commitlint/config-conventional` | Validar que cada commit cumpla Conventional Commits. |

## Requisitos previos

- **Node.js 24.22.1** y **npm 12.2.1**
  - Con nvm: `nvm install` y `nvm use` (lee `.nvmrc`).
  - Sin nvm: instalar Node 24.22.1 desde <https://nodejs.org/dist/v24.22.1/> y luego
    `npm install -g npm@12.2.1`.
  - Comprobar: `node -v` → `v24.22.1` y `npm -v` → `12.2.1`.
- **Git**.
- Para el modo **api**: el backend FastAPI de GameVault (Python 3.12+).

## Instalación

```bash
git clone https://github.com/SantiagoSierraA/gamevault-frontend.git
cd gamevault-frontend
npm install            # instala dependencias y activa los hooks de Husky
cp .env.example .env.local   # Windows (PowerShell): Copy-Item .env.example .env.local
```

## Variables de entorno

Definidas en `.env.example` (copiar a `.env.local`, que **no** se versiona):

| Variable | Valores | Descripción |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | p. ej. `http://localhost:8000` | URL base pública del backend FastAPI, sin `/` final. |
| `NEXT_PUBLIC_DATA_SOURCE` | `mock` \| `api` | Origen de datos. Cualquier otro valor se rechaza al iniciar. |

Ambas son públicas (se incrustan en el navegador): no contienen secretos. Tras cambiarlas hay que
reiniciar `npm run dev` (o volver a compilar).

## Ejecución en modo mock (sin backend)

```bash
# .env.local
NEXT_PUBLIC_DATA_SOURCE=mock
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000

npm run dev
```

Abrir <http://localhost:3000>. Los cambios simulados (carrito, compras, etc.) se guardan solo en el
navegador y pueden restablecerse.

## Ejecución en modo api (con FastAPI)

1. Levantar el backend (ver su README). Resumen:

   ```bash
   cd ../Backend
   python -m venv .venv
   .venv\Scripts\activate        # Windows  ·  source .venv/bin/activate en macOS/Linux
   pip install -r requirements.txt
   copy .env.example .env        # Windows  ·  cp .env.example .env
   alembic upgrade head
   uvicorn app.main:app --reload
   ```

   Comprobar <http://localhost:8000/health> y la documentación en <http://localhost:8000/docs>.
   El `CORS_ORIGINS` del backend debe incluir `http://localhost:3000` (por defecto es `*`).

2. Configurar el frontend y levantarlo:

   ```bash
   # .env.local
   NEXT_PUBLIC_DATA_SOURCE=api
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8000

   npm run dev
   ```

## Comandos

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo en <http://localhost:3000>. |
| `npm run build` | Compilación de producción. |
| `npm run start` | Sirve la compilación de producción. |
| `npm run lint` | ESLint sobre todo el proyecto. |
| `npm run typecheck` | Comprobación de tipos de TypeScript. |
| `npm run test` | Pruebas automatizadas (Vitest, una ejecución). |
| `npm run test:watch` | Pruebas en modo observación. |

## Credenciales de demostración

**Modo mock** (definidas en `src/mocks`; solo funcionan en modo mock):

| Rol | Correo | Contraseña | Estado |
|---|---|---|---|
| Administrador | `admin@gamevault.ucn.cl` | `ChangeMe123!` | Activo |
| Usuario | `maria.torres@example.com` | `Password123!` | Activo, con biblioteca, deseados y carrito |
| Usuario | `suspendido@example.com` | `Password123!` | Suspendido (login responde 403) |

**Modo api**: las cuentas las siembra el backend (ver la sección *Datos y credenciales del seeder* de
su README), por ejemplo `admin@gamevault.ucn.cl` / `ChangeMe123!` y
`maria.torres@example.com` / `Password123!`.

## Estructura del proyecto

```text
src/
├── app/         # Rutas, páginas, layouts, loading.tsx y error.tsx (App Router)
├── components/  # Componentes visuales reutilizables, sin acceso HTTP
├── services/    # Contratos de dominio y fábrica de adaptadores mock/api
├── types/       # Tipos TypeScript compartidos (modelos, formularios, respuestas)
├── hooks/       # Hooks de sesión, consultas y comportamiento de interfaz
├── lib/         # Cliente HTTP, configuración, validadores y utilidades
├── mocks/       # Datos mínimos, escenarios controlados y adaptadores mock
└── tests/       # Pruebas automatizadas
public/          # Imágenes y recursos estáticos
docs/            # Documentación de arquitectura y contratos
```

Detalle en [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md).

## Flujo de trabajo (GitFlow y Conventional Commits)

- `main`: versión estable; recibe `develop` mediante PR revisado.
- `develop`: integración; recibe las ramas `feature/*` mediante PR revisado por otro integrante.
- `feature/<nombre>`: una por funcionalidad, creada desde `develop` actualizado.
- Commits: `tipo(alcance): descripción` con tipos `feat`, `fix`, `docs`, `style`, `refactor`,
  `perf`, `test`, `build`, `ci`, `chore`.

### Pre-commit

Los hooks están versionados en `.husky/` y se activan solos con `npm install` (script `prepare`):

- **pre-commit**: ejecuta `npm run lint`, `npm run typecheck` y `npm run test`.
- **commit-msg**: valida el mensaje con commitlint (`commitlint.config.mjs`).

Para comprobarlo: `git commit -m "cambios"` debe ser rechazado; `git commit -m "docs: ejemplo"` pasa.

## Pruebas y verificación manual

```bash
npm run test        # 23 archivos, 111 pruebas (Vitest + Testing Library, modo mock)
npm run lint && npm run typecheck && npm run build
```

### Qué cubren las pruebas

| Área | Archivo | Qué comprueba |
|---|---|---|
| Contrato del cliente HTTP | `src/tests/auth/auth-api-adapter.test.ts` | Ruta, método, Bearer y mapeo de `POST /auth/login` y `/auth/me`; 401, 422 por campo, 429, red y 500 |
| Filtros del catálogo | `src/tests/catalog/catalog-filters.test.ts` | Filtros combinados en la URL, valores manipulados, parámetros exactos de `GET /games` y rango de precios |
| Estado del carrito | `src/tests/cart/cart-state.test.tsx` | Agregar sin sesión, contador, recarga con el token guardado y rechazo del servidor |
| Protección por rol | `src/tests/auth/role-navigation.test.tsx` | 401 sin sesión con ruta de retorno, 403 con rol usuario, acceso admin y sesión vencida |
| Validación de formularios | `src/tests/auth/register-validation.test.tsx` | Reglas de contraseña y correo, foco en el primer error y datos conservados si el servidor rechaza |
| Estados vacío y error | `src/tests/orders/orders-pages.test.tsx` | Historial vacío, error recuperable y pedido ajeno como 404 |

El resto de la suite cubre los adaptadores api y mock de cada módulo (catálogo, carrito, compras,
biblioteca, deseados, reseñas y administración), el flujo de compra y las pantallas de biblioteca y
administración (suspensión confirmada, formulario de juegos y 403 del servidor).

### Verificación manual

Teclado (sin mouse), en todas las rutas:

- [ ] `Tab` muestra primero "Saltar al contenido principal" y lleva a `<main>`.
- [ ] Cada enlace, botón, campo y tarjeta muestra el contorno de foco.
- [ ] Los menús móviles abren con `Enter` y cierran con `Escape`.
- [ ] Los diálogos de confirmación atrapan el foco, cierran con `Escape` y lo devuelven al botón que los abrió.
- [ ] Un formulario inválido enfoca el primer campo con error.

Responsive, sin desplazamiento horizontal:

- [ ] 375 px y 768 px: menú desplegable en la tienda y en el área admin.
- [ ] 1280 px y 1440 px: menú completo y sesión visibles en la misma línea.

### Recorrido sugerido (modo mock)

1. Sin sesión: buscar, combinar dos filtros en `/catalogo`, abrir un juego y agregarlo al carrito.
2. Iniciar sesión como María: el carrito de invitado se fusiona; comprar y ver el pedido en `/compras`.
3. Biblioteca, deseados y reseña de un juego comprado; en un juego no comprado se explica por qué no se puede reseñar.
4. Como administrador: crear o editar un juego, previsualizar una imagen y consultar usuarios y estadísticas.
5. Errores: contraseña incorrecta, cuenta suspendida (403) y, con el selector *Escenario*, sesión expirada, falla de red y error 500 con reintento.
6. Con María, abrir `/admin`: la interfaz responde 403.
7. En modo api, repetir una compra o una edición y volver a consultarla para mostrar que el backend la persistió.

## Resolución de problemas frecuentes

| Problema | Solución |
|---|---|
| `npm install` falla con `EBADENGINE` | La versión de Node o npm no es la exigida. Revisa `node -v` / `npm -v` (ver *Requisitos previos*). |
| La app indica que `NEXT_PUBLIC_DATA_SOURCE` es inválida | Usa exactamente `mock` o `api` en `.env.local` y reinicia `npm run dev`. |
| En modo api aparece "No se pudo conectar con el servidor" | El backend no está levantado o la URL es incorrecta. Revisa <http://localhost:8000/health>. |
| Error de CORS en la consola del navegador | Agrega `http://localhost:3000` a `CORS_ORIGINS` en el `.env` del backend y reinícialo. |
| `429 Demasiadas solicitudes` al iniciar sesión | El backend limita `/auth/*` a 5 solicitudes por minuto por IP. Espera el tiempo indicado. |
| No llega el código de verificación (modo api) | En modo desarrollo el backend lo guarda en `Backend/outbox/` como archivo `.html`. |
| Los hooks de Git no se ejecutan | Ejecuta `npm install` (o `npx husky`) dentro del repositorio. |
| Errores de archivos bloqueados en OneDrive | Pausa la sincronización o excluye `node_modules` y `.next`. |

---

Proyecto desarrollado en equipo por Santiago Sierra (@SantiagoSierraA) y Emerson (@JaZzel18).
