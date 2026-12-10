# Ejecutar y verificar Mapromet

## Requisitos

Node.js 24 LTS, npm y Docker con contenedores Linux. Ejecuto una arquitectura de microservicios con código en el repositorio común. Auth y Gateway tienen procesos y contenedores separados; Auth conserva su propia base. Prisma 6 se conserva para compatibilidad con Customers. Las dependencias transitivas de herramientas se fijan con overrides y se verifican con generación/migraciones/pruebas.

## Preparación

1. npm ci
2. npm run generate
3. Copiar .env.example a .env. Definir AUTH_DB_PASSWORD, JWT_SECRET y SEED_PASSWORD con valores propios. Generar un secreto con node -e "console.log(require('crypto').randomBytes(32).toString('hex'))". No publicarlo.
4. docker compose --env-file .env -f compose.auth.yml up --build -d

Gateway queda en http://localhost:3000; Auth solo en la red interna. PostgreSQL se publica en 127.0.0.1:5434 para desarrollo. La migración se ejecuta una sola vez por arranque del servicio migrate y el servicio Auth espera su finalización. Los datos se conservan en auth_data. No usar down -v salvo que se quiera eliminar explícitamente la base.

## Cuentas locales

Para poblar Auth desde el host: configurar DATABASE_URL y SEED_PASSWORD como variables de entorno; ejecutar npm run db:seed. La URL es postgresql://auth_user:TU_PASSWORD@localhost:5434/mapromet_auth?schema=auth. Las contraseñas con caracteres reservados necesitan codificación URL; se recomienda generar hex para la contraseña local de DB.

| Cuenta | Usuario UUID | Rol |
| --- | --- | --- |
| cliente.a@example.test | 11111111-1111-4111-8111-111111111111 | cliente |
| cliente.b@example.test | 22222222-2222-4222-8222-222222222222 | cliente |
| admin@example.test | 99999999-9999-4999-8999-999999999999 | administrador |

El seed no cambia contraseñas ni estado de cuentas existentes y se niega a correr con NODE_ENV=production. Los UUIDs son los mismos del seed de Customers de Gustavo. Acordar el uso compartido de estas cuentas con el equipo antes de una demo integrada.

## Desarrollo sin contenedores de aplicación

Levantar solo auth-db y migrate. Configurar DATABASE_URL y JWT_SECRET en la terminal. Ejecutar npm run dev:auth y npm run dev:gateway en terminales separadas. Los puertos por defecto son Gateway 3000, Auth 3001, Customers 3002, Catalog 3003, Orders 3004 y Requests 3005. Cada workspace soporta npm run dev -w @mapromet/NOMBRE y npm run start -w @mapromet/NOMBRE tras compilar.

Para Customers: integrar su rama mediante PR, mantener AUTH_MODE=jwt y compartir JWT_SECRET. En Compose, CUSTOMERS_URL y CATALOG_URL apuntan al host por defecto; se pueden configurar hacia servicios internos. No afirmar que los scaffolds de esta rama sustituyen los servicios de Gustavo o Shannel.

## Pruebas

npm run build, npm run typecheck y npm test ejecutan validaciones y pruebas HTTP. Las pruebas de DB se omiten explícitamente sin TEST_DATABASE_URL.

Para PostgreSQL real:

1. docker compose -f compose.test.yml up -d --wait
2. Definir DATABASE_URL y TEST_DATABASE_URL como postgresql://mapromet_test:local-test-only@localhost:55439/mapromet_auth_test?schema=auth
3. npm run db:migrate
4. npm test
5. docker compose -f compose.test.yml down

La base de prueba es efímera, aislada y debe terminar en _test. El suite borra sus usuarios y sesiones. Nunca apuntar TEST_DATABASE_URL a una base con datos reales. CI ejecuta los mismos pasos con PostgreSQL 16 y comprueba la construcción del contenedor.

## Salud, revisión y despliegue

GET /health confirma proceso HTTP, no dependencia de base. GET /ready de Auth comprueba SELECT 1. Cada desarrollador implementa el mismo contrato de salud en su servicio; Jhon valida el entorno integrado. Antes de despliegue externo: dominio/HTTPS, origen del frontend, secretos reales, credenciales por servicio, respaldo y límites distribuidos. El Compose entregado es de desarrollo e integración.

## Referencias técnicas consultadas

- https://www.prisma.io/docs/orm/v6/prisma-schema/overview/generators
- https://expressjs.com/en/advanced/best-practice-security/

## Operación independiente de los microservicios

Uso `compose.auth.yml` para el subconjunto Auth/Gateway de mi entrega. La imagen de construcción es compartida, pero cada contenedor inicia un único proceso: Auth ejecuta `services/auth-service/dist/server.js` y Gateway ejecuta `gateway/dist/server.js`. El contenedor `migrate` es una tarea de migración de Auth y termina al completarla.

Para reconstruir y reemplazar solo Gateway ejecuto `docker compose --env-file .env -f compose.auth.yml up -d --build --no-deps gateway`. Para Auth uso el mismo comando con `auth`, después de aplicar cualquier migración necesaria con `docker compose --env-file .env -f compose.auth.yml run --rm migrate`. No necesito reiniciar el otro servicio. El Dockerfile actual compila todos los workspaces; dejo explícito este acoplamiento de construcción, aunque los procesos y despliegues son separados.

Documento los límites y la integración pendiente en [arquitectura de microservicios](arquitectura-microservicios.md).
