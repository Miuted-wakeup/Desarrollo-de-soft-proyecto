# Customers Service — Portal de Clientes (Mapromet)

Microservicio responsable del contexto delimitado **Clientes** (`ADR-001` a `ADR-004`).

## Alcance Sprint 1 (`T3T1-61`)
- **`T3T1-100`**: Resolución de identidad autenticada (`usuario_id` desde JWT `sub` o cabeceras confiables del API Gateway) vinculada a `clientes.clientes.usuario_id`.
- **`T3T1-101`**: Consulta `QRY-CLI-01 (GetCustomerProfile)` expuesta en `GET /customers/me` con persistencia en PostgreSQL (`Prisma`, esquema `clientes`) y documentación interactiva en `GET /docs` (Swagger UI).
- **`T3T1-102`**: Aislamiento entre clientes (`RNF-07`) y proyección estricta de DTO (nunca expone hashes ni tokens).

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

- **Swagger UI (vista limpia de respuestas):** `http://localhost:3002/docs`
- **Healthcheck:** `http://localhost:3002/health`
- **Generar tokens JWT de prueba (Cliente A, Cliente B, Admin):**
  ```bash
  npm run dev:token
  ```

## Pruebas automatizadas
```bash
npm run typecheck
npm test
```
