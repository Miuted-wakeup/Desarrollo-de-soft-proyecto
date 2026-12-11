# Customers Service — Portal de Clientes (Mapromet)

Microservicio responsable del contexto delimitado **Clientes** (`ADR-001` a `ADR-005`).

## Alcance implementado
- **`T3T1-100`**: Resolución de identidad autenticada (`usuario_id` desde JWT `sub` con verificación opcional `iss`/`aud`, o cabeceras confiables del API Gateway) vinculada a `clientes.clientes.usuario_id`.
- **`T3T1-101`**: Consulta `QRY-CLI-01 (GetCustomerProfile)` expuesta en `GET /customers/me` con persistencia en PostgreSQL (`Prisma`, esquema `clientes`) y documentación interactiva en `GET /docs` (Swagger UI).
- **`T3T1-102`**: Aislamiento entre clientes (`RNF-07`) y proyección estricta de DTO (nunca expone hashes ni tokens).
- **`T3T1-146` (`JS-03` / `ACT-CLI-01`)**: Actualización parcial del perfil propio en `PATCH /customers/me` restringida exclusivamente a `nombreContacto`, `telefono` y `correoContacto`.
- **Salud y contrato ADR-005**: `GET /health` (liveness), `GET /ready` (readiness con caché TTL de 10 s `READINESS_CACHE_MS` y cabecera `X-Readiness-Cache`), límite JSON de 16 KiB, sobres uniformes `{ error: { code, message } }` y contrato fuente en `docs/openapi.yaml` (`/openapi.yaml`, `/openapi.json`, `/docs`).
- **Workspace y CI/CD**: `Makefile` estándar, `docker-compose.yml` aislado con perfil `dev` (hot-reload), ESLint + Prettier y guard en `prisma/seed.ts` que bloquea ejecución en `NODE_ENV=production`.

## Ejecución local
```bash
cd services/customers-service
cp .env.example .env
# Ajustar DATABASE_URL en .env con tus credenciales de PostgreSQL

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

- **Swagger UI / OpenAPI:** `http://localhost:3002/docs`, `/openapi.json`, `/openapi.yaml`
- **Liveness / Readiness:** `http://localhost:3002/health` y `http://localhost:3002/ready`
- **Generar tokens JWT de prueba (Cliente A, Cliente B, Admin):**
  ```bash
  npm run dev:token
  ```

## Calidad y pruebas automatizadas
```bash
npm run lint
npm run format:check
npm run typecheck
npm test
```
