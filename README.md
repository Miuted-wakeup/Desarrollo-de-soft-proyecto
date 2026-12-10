# Mapromet · Portal de Clientes

Sistema con arquitectura de microservicios del equipo SOF 3 TEAM 1 — Desarrollo de Software III, Universidad del Valle. En esta rama desarrollo mi entrega como Juan Esteban Campiño: API Gateway, Auth Service, contratos, ADRs y preparación común de servicios.

## Estado de esta rama

Implementé Auth y Gateway y los validé con pruebas HTTP y PostgreSQL. Customers, Catalog, Orders y Requests contienen la estructura de T3T1-53; su lógica de negocio pertenece a sus responsables. Customers ya tiene implementación en la rama `gustavo`, pendiente de integración mediante su PR. Conservo los documentos originales en `docs/`.

## Empezar

Requisitos: Node.js 24, npm y Docker Linux.

```sh
npm ci
npm run generate
npm run build
npm run typecheck
npm test
```

La [guía de operación](docs/operacion.md) explica secretos locales, PostgreSQL, migraciones, seeds, contenedores y pruebas de persistencia. El [contrato REST](docs/contracts/auth-gateway.md) define identidad, rutas, errores y seguridad. Las pruebas DB solo corren con `TEST_DATABASE_URL` explícito.

## Arquitectura de microservicios

Implemento cinco microservicios de dominio —Auth, Customers, Catalog, Orders y Requests— detrás de un API Gateway. Mantengo el código en un repositorio común (monorepo), como establece ADR-001. Cada servicio tiene su propio proceso, API y propiedad de datos; compartir repositorio no los convierte en una aplicación monolítica.

El diagrama representa la arquitectura objetivo. En esta entrega ejecuto Auth y Gateway; la integración de los otros cuatro servicios sigue pendiente.

```mermaid
flowchart LR
  UI[Frontend React] --> GW[API Gateway :3000]
  GW --> AUTH[Auth :3001]
  GW --> C[Customers :3002]
  GW --> CAT[Catalog :3003]
  GW -. integración pendiente .-> O[Orders :3004]
  GW -. integración pendiente .-> R[Requests :3005]
  AUTH --> ADB[(PostgreSQL Auth)]
  C --> CDB[(PostgreSQL Customers)]
  CAT --> CATDB[(PostgreSQL Catalog)]
  O --> ODB[(PostgreSQL Orders)]
  R --> RDB[(PostgreSQL Requests)]
```

Auth firma JWT con `sub=usuario_id` y `role`. Gateway verifica el JWT y reenvía el Bearer original; nunca confía en identidad enviada por cabeceras. Cada servicio es dueño de sus datos. `cliente_id` se resuelve en Customers, no se inventa en Auth. Orders y Requests mantienen sus contextos propios y se integran cuando sus contratos estén implementados.

## Responsabilidades

| Integrante | Área |
| --- | --- |
| Juan Esteban Campiño — Esteban4-CRo | Gateway, Auth, ADRs y convenciones comunes |
| Gustavo Salazar — Miuted-wakeup | Customers y Catalog |
| Shannel Bejarano — Nel10 | Orders y Requests |
| Jhon Deibyd Tabares | Docker, PostgreSQL y pruebas de integración del equipo |
| Simón Sepúlveda — Sepul11 | Jira, seguimiento y backlog |

## Navegación

- [Límites y ejecución independiente de los microservicios](docs/arquitectura-microservicios.md)
- [Documentación fuente](docs/README.md)
- [Entrega y trazabilidad de Esteban](docs/entrega-esteban.md)
- [GitHub Project de Esteban](https://github.com/users/Esteban4-CRo/projects/3)
- [ADRs separados](docs/adr/README.md)
- [OpenAPI](docs/contracts/openapi.json)
- [Contribuir y revisar](CONTRIBUTING.md)
- [README inicial conservado](docs/README-inicial.md)

Una sola base por dominio, una sola revisión por PR. Los detalles nuevos de integración están registrados en ADR-005 como pendientes de revisión del equipo; no se presentan como acuerdos anteriores.
