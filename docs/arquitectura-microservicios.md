# Mi implementación de la arquitectura de microservicios

Sigo ADR-001: cinco microservicios de dominio y un API Gateway. Uso monorepo para organizar el código del equipo. No implemento un servidor único que importe y ejecute todos los dominios dentro del mismo proceso.

| Componente | Proceso y puerto | Propiedad de datos | Estado de mi entrega |
| --- | --- | --- | --- |
| API Gateway | gateway, 3000 | Sin base de negocio | Implementado; enruta HTTP y valida JWT |
| Auth | auth-service, 3001 | Usuarios, credenciales y sesiones en PostgreSQL de Auth | Implementado con migración propia |
| Customers | customers-service, 3002 | Perfil y datos de clientes | Estructura local; implementación de Gustavo pendiente de integrar |
| Catalog | catalog-service, 3003 | Productos y catálogo | Estructura local; integración de Gustavo pendiente |
| Orders | orders-service, 3004 | Pedidos y estados | Estructura local; integración de Shannel pendiente |
| Requests | requests-service, 3005 | Solicitudes | Estructura local; integración de Shannel pendiente |

## Límites que mantengo

- Comunico Gateway y Auth por HTTP mediante `AUTH_URL`. Configuro Customers y Catalog con sus propias URL.
- Mantengo un punto de entrada y un proceso por servicio. Compose ejecuta Gateway y Auth en contenedores separados.
- Reservo las tablas y migraciones de Auth para Auth. Gateway no consulta su base directamente.
- Comparto utilidades técnicas en `packages/platform`; no comparto repositorios de negocio ni acceso a tablas de otros servicios.
- Uso identificadores y contratos de API para relacionar dominios. No aplico el MER histórico con claves foráneas entre servicios como instalador de Auth.

## Alcance y límites actuales

Comparto una receta Docker y una etapa de compilación para los workspaces. Esto acopla la construcción, pero cada contenedor ejecuta un servicio y puedo reemplazarlo por separado. Documento los comandos en [operación](operacion.md#operación-independiente-de-los-microservicios).

El Compose de mi entrega incluye Auth, Gateway, PostgreSQL de Auth y una tarea de migración. No representa todavía el despliegue completo de los cinco microservicios. Las rutas de Orders y Requests se integrarán cuando sus contratos estén implementados; no las presento como operativas.

Conservo los ADRs aceptados y sus alternativas descartadas. Las menciones históricas a monolitos en ADR-001 describen opciones descartadas, no la arquitectura elegida. El README inicial y el informe de puntos críticos son antecedentes; el estado actual está documentado aquí y en el README principal.
