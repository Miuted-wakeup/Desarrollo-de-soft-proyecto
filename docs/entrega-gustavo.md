# Entrega de Gustavo Salazar (`Miuted-wakeup`) — Portal de Clientes Mapromet

Implementación de los microservicios de dominio asignados en la rama `gustavo` (`services/customers-service` y `services/catalog-service`), siguiendo `ADR-001` a `ADR-005`, `Queries & Actions`, `JobStories` y el contrato de integración con `Esteban4-CRo/mapromet-auth-service` y `Esteban4-CRo/mapromet-api-gateway`.

---

## Trazabilidad de tareas (Jira `T3T1` / GitHub Issues)

| Clave | Historia / Tarea | Servicio | Estado | Evidencia principal |
| :--- | :--- | :--- | :--- | :--- |
| `T3T1-152` | Inicializar Customers Service y Catalog Service | Ambos | Implementado | `services/customers-service/`, `services/catalog-service/`, `docker-compose.yml` |
| `T3T1-61` | Consultar el perfil propio en Customers Service | `customers-service` | Implementado y probado | `GET /customers/me` |
| `T3T1-100` | Relacionar identidad autenticada con cliente | `customers-service` | Implementado y probado | `auth.middleware.ts` (`sub`/`role` + `iss`/`aud` opcional) |
| `T3T1-101` | Implementar `GetCustomerProfile` con persistencia | `customers-service` | Implementado y probado | Prisma schema `clientes`, DTO allowlist, Swagger UI |
| `T3T1-102` | Validar aislamiento entre clientes (`RNF-07`) | `customers-service` | Implementado y probado | `tests/integration/customer-profile.isolation.test.ts` |
| `T3T1-146` | Actualizar campos permitidos del perfil (`JS-03` / `ACT-CLI-01`) | `customers-service` | Implementado y probado | `PATCH /customers/me` (`nombreContacto`, `telefono`, `correoContacto`) |
| `T3T1-64` | Consultar el catálogo desde Catalog Service | `catalog-service` | Implementado y probado | `GET /catalog/products`, `GET /catalog/products/:id`, `GET /catalog/categories` |
| `T3T1-109` | Preparar categorías y productos de prueba | `catalog-service` | Implementado | `prisma/migrations/20261211000000_init_catalogo`, `prisma/seed.ts` (4 categorías, 8 activos, 2 inactivos) |
| `T3T1-110` | Implementar `GetProductCatalog` y filtros/paginación acordados | `catalog-service` | Implementado y probado | Validación estricta Zod, paginación, manejo de lista vacía y `400 VALIDATION_ERROR` |

---

## Endpoints y contratos (`ADR-005` / Cap. 3 y 9)

### 1. `customers-service` (puerto `3002`, base `mapromet_customers`, esquema `clientes`)
- `GET /health` → Liveness: `200 { status: "ok", service: "customers-service" }` (sin consultar BD).
- `GET /ready` → Readiness con caché TTL (`READINESS_CACHE_MS=10000`, header `X-Readiness-Cache: hit | miss`): `200` si PostgreSQL responde (`SELECT 1`), `503 { error: { code: "NOT_READY", message } }` si no.
- `GET /customers/me` *(rol `cliente`)* → `QRY-CLI-01`: perfil propio del usuario autenticado (`usuario_id = sub`) con sus direcciones; ignora query/headers falsos (`RNF-07`).
- `PATCH /customers/me` *(rol `cliente`)* → `ACT-CLI-01`: actualiza únicamente `nombreContacto`, `telefono` y `correoContacto` del cliente autenticado; rechaza campos protegidos (`nit`, `razonSocial`, `usuarioId`, `role`) con `400 VALIDATION_ERROR`.
- `GET /docs`, `GET /openapi.json` y `GET /openapi.yaml` → Contrato OpenAPI 3.0.3 servido desde `services/customers-service/docs/openapi.yaml`.

### 2. `catalog-service` (puerto `3003`, base `mapromet_catalog`, esquema `catalogo`)
- `GET /health` → Liveness: `200 { status: "ok", service: "catalog-service" }`.
- `GET /ready` → Readiness con caché TTL (`READINESS_CACHE_MS=10000`, header `X-Readiness-Cache: hit | miss`): `200` si PostgreSQL responde, `503 NOT_READY` si no.
- `GET /catalog/products` *(rol `cliente`)* → `QRY-CAT-01`: lista paginada de productos **publicados** (`activo = true`).
  - Query params permitidos: `search`, `categoriaId` (UUID), `categoria`, `material`, `precioMin`, `precioMax`, `sortBy` (`nombre` | `precioReferencia` | `creadoEn`), `sortOrder` (`asc` | `desc`), `page` (`1..10000`), `limit` (`1..100`).
  - Parámetros inválidos o desconocidos (por ejemplo `activo=false`) devuelven `400 VALIDATION_ERROR`.
  - Cuando no hay coincidencias devuelve `200 { data: [], meta: { page, limit, total: 0, totalPages: 0 } }`.
- `GET /catalog/products/:id` *(rol `cliente`)* → detalle de producto activo (`404 PRODUCT_NOT_FOUND` si no existe o está inactivo).
- `GET /catalog/categories` *(rol `cliente`)* → lista ordenada de categorías.
- `GET /docs`, `GET /openapi.json` y `GET /openapi.yaml` → Contrato OpenAPI 3.0.3 servido desde `services/catalog-service/docs/openapi.yaml`.

---

## Prácticas de ingeniería y sustentación (*Microservices: Up and Running*, Cap. 1–10)

- **Workspace estándar (Cap. 8):** `Makefile` en raíz y en cada servicio (`start`, `start-dev`, `stop`, `build`, `test`, `lint`, `typecheck`, `migrate`, `seed`, `docker-test`, `docker-lint`), `docker-compose.yml` propio por servicio con perfil `dev` (hot-reload), ESLint + Prettier y bloqueo de `prisma/seed.ts` cuando `NODE_ENV=production`.
- **CI/CD automatizado (Cap. 6 y 10):** `.github/workflows/ci-services.yml` (lint, format, typecheck, build, tests, guard de seed, smoke test con PostgreSQL 16 y `docker build`) y `.github/workflows/release-images.yml` (publicación de imágenes agnósticas en GHCR ante tags `v*`, `customers-v*`, `catalog-v*`).
- **Guía de sustentación:** Ver `docs/guia-sustentacion-libro.md` para preguntas frecuentes del libro (datos embebidos, SEED(S)/CQS, *Keep Microservices Unaware*, *Readiness cache*, etc.).

---

## Seguridad, aislamiento y compatibilidad con Auth/Gateway

- **JWT HS256 (`ADR-004` / `ADR-005`):** ambos servicios validan `Authorization: Bearer <token>` firmado con `JWT_SECRET`. Cuando `JWT_ISSUER` y `JWT_AUDIENCE` están configurados (por defecto `mapromet-auth` y `mapromet-portal`), validan también `iss` y `aud` emitidos por `mapromet-auth-service`.
- **RBAC:** endpoints de negocio restringidos al rol `cliente`; el rol `administrador` recibe `403 FORBIDDEN`.
- **UUIDs de seed compatibles:** `customers-service` usa los mismos UUIDs de `Esteban4-CRo/mapromet-auth-service` (`11111111-...` Cliente A, `22222222-...` Cliente B).
- **Límites y errores uniformes:** cuerpo JSON limitado a `16 KiB` y sobres `{ error: { code, message } }` (`UNAUTHORIZED`, `FORBIDDEN`, `VALIDATION_ERROR`, `INVALID_BODY`, `NOT_FOUND`, `CUSTOMER_PROFILE_NOT_FOUND`, `PRODUCT_NOT_FOUND`, `NOT_READY`, `INTERNAL_ERROR`).

---

## Instalación, pruebas y conexión con el API Gateway

### Pruebas unitarias e integración (sin base de datos externa)
```bash
# Customers Service
cd services/customers-service
npm ci
npm run prisma:generate
npm run typecheck
npm run build
npm test

# Catalog Service
cd ../catalog-service
npm ci
npm run prisma:generate
npm run typecheck
npm run build
npm test
```

### Arranque en contenedores con PostgreSQL independiente por servicio
```bash
# Desde la raíz del repositorio
docker compose up --build -d

# Aplicar migraciones y cargar datos de prueba (si no se ejecutó seed aún)
docker compose exec customers-service npm run prisma:seed
docker compose exec catalog-service npm run prisma:seed
```

### Conexión con `mapromet-auth-service` y `mapromet-api-gateway` (Esteban)
1. Usar el mismo `JWT_SECRET`, `JWT_ISSUER=mapromet-auth` y `JWT_AUDIENCE=mapromet-portal` en Auth, Gateway, Customers y Catalog.
2. En el `.env` de `mapromet-api-gateway`:
   - `AUTH_URL=http://localhost:3001`
   - `CUSTOMERS_URL=http://localhost:3002`
   - `CATALOG_URL=http://localhost:3003`
3. Nota de integración futura en Gateway: `GET /customers/me` y `GET /catalog/products` ya están enrutados en `mapromet-api-gateway`; para exponer `PATCH /customers/me`, `GET /catalog/products/:id` y `GET /catalog/categories` desde el Gateway bastará habilitar esas rutas en el proxy de Esteban.
