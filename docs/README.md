# Documentación — Portal de Clientes (Mapromet)

Documentación migrada desde Google Drive y organizada siguiendo la estructura definida en la sección 17 del Documento Maestro.

## Índice de artefactos

| Categoría | Archivo | Descripción |
| :--- | :--- | :--- |
| **Documento Maestro** | [Portal-de-Clientes-Mapromet.pdf](./master/Portal-de-Clientes-Mapromet.pdf) / [.docx](./master/Portal-de-Clientes-Mapromet.docx) | Visión general, alcance, requerimientos (RF/RNF), épicas, Job Stories y estado del proyecto. |
| **Requerimientos (JTBD)** | [JTBD-Portal-de-Clientes-Mapromet.docx](./requirements/JTBD-Portal-de-Clientes-Mapromet.docx) | Jobs To Be Done y matriz de trazabilidad con Job Stories y épicas. |
| **Arquitectura (ADRs)** | [ADR-001 — Arquitectura de microservicios](./adr/ADR-001-arquitectura-microservicios.md)<br>[ADR-002 — Tecnologías de frontend y backend](./adr/ADR-002-tecnologias-frontend-backend.md)<br>[ADR-003 — PostgreSQL por servicio](./adr/ADR-003-postgresql.md)<br>[ADR-004 — Autenticación y autorización](./adr/ADR-004-autenticacion-autorizacion.md)<br>[PDF consolidado original](./adr/ADR_Portal_Clientes_Plasticos_Microservicios.pdf) | Decisiones arquitectónicas `ADR-001` a `ADR-004` (microservicios, stack, PostgreSQL, JWT + RBAC). |
| **Event Storming** | [Event_storming_del_Portal_de_Clientes.pdf](./event-storming/Event_storming_del_Portal_de_Clientes.pdf) | Actores, comandos, consultas, eventos de dominio, políticas y límites de contexto. |
| **Diagramas de Secuencia** | [Diagramas_de_Secuencia_Portal_de_Clientes.pdf](./diagrams/sequence/Diagramas_de_Secuencia_Portal_de_Clientes.pdf) | Flujos PlantUML iniciales (`LoginCustomer`, `GetProductCatalog`, `GetCustomerOrders`, `GetOrderStatus`, `CreateCustomerRequest`). |
| **Queries & Actions** | [Queries-and-Actions-Portal-de-Clientes-Mapromet.docx](./queries-actions/Queries-and-Actions-Portal-de-Clientes-Mapromet.docx) | Catálogo de consultas y acciones por contexto delimitado (`Auth`, `Clientes`, `Catálogo`, `Pedidos`, `Solicitudes`). |
| **Base de Datos (MER V1)** | [V1_MER.sql](../database/V1_MER.sql) / [V1_MER.pdf](../database/V1_MER.pdf) | Modelo entidad-relación inicial de referencia en PostgreSQL (5 esquemas, 11 tablas). |
| **Auditoría Técnica** | [informe-puntos-criticos-arquitectura.md](./informe-puntos-criticos-arquitectura.md) | Revisión técnica de brechas en `V1_MER.sql`, contratos JWT/Gateway y estándares del monorepo. |
