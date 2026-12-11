# Catalog Service — Portal de Clientes (Mapromet)

Microservicio responsable del contexto delimitado **Catálogo** (`ADR-001` a `ADR-005`).

## Alcance implementado (`T3T1-64` / Sprint 2)
- **`T3T1-109`**: Esquema `catalogo` en PostgreSQL (`categorias`, `productos`) con migración Prisma sin FKs externas y `seed.ts` idempotente (4 categorías, 8 productos activos y 2 inactivos).
- **`T3T1-110`**: Consulta `QRY-CAT-01 (GetProductCatalog)` en `GET /catalog/products` con búsqueda (`search`), filtros (`categoriaId`, `categoria`, `material`, `precioMin`, `precioMax`), ordenamiento (`sortBy`, `sortOrder`), paginación (`page`, `limit`), manejo limpio de lista vacía y rechazo estricto (`400 VALIDATION_ERROR`) de parámetros inválidos o desconocidos. Además expone `GET /catalog/products/:id` y `GET /catalog/categories`.
- **Integración API Gateway (`T3T1-111` / ADR-005)**: Protegido con JWT HS256 (`sub`, `role: "cliente"`, validación opcional `iss`/`aud`), límites de carga de 16 KiB, `GET /health` (liveness), `GET /ready` (readiness con caché TTL de 10 s `READINESS_CACHE_MS` y cabecera `X-Readiness-Cache`), y contrato en `docs/openapi.yaml` (`/openapi.yaml`, `/openapi.json`, `/docs`).
- **Workspace y CI/CD**: `Makefile` estándar, `docker-compose.yml` aislado con perfil `dev` (hot-reload), ESLint + Prettier y guard en `prisma/seed.ts` que bloquea ejecución en `NODE_ENV=production`.

## Ejecución local
```bash
cd services/catalog-service
cp .env.example .env
# Ajustar DATABASE_URL y JWT_SECRET en .env

npm install
npm run prisma:generate
npm run prisma:migrate:deploy
npm run prisma:seed
npm run dev
```

O con contenedores (`make help` para todos los targets):
```bash
make start-dev
```

- **Swagger UI / OpenAPI:** `http://localhost:3003/docs`, `/openapi.json`, `/openapi.yaml`
- **Liveness / Readiness:** `http://localhost:3003/health` y `http://localhost:3003/ready`

## Calidad y pruebas automatizadas
```bash
npm run lint
npm run format:check
npm run typecheck
npm test
```
