# ADR-001: Adopción de una arquitectura de microservicios para el Portal de Clientes

Proyecto: Mapromet (portal-clientes-plasticos) · Universidad del Valle, Tecnología en Desarrollo de Software · Desarrollo de Software III

Autores: Shannel Bejarano, Juan Esteban Campiño, Gustavo Salazar Urrutia, Simon Sepulveda Velasco y Jhon Deibyd Tabares Huertas · Fecha: 31 de octubre de 2026

## Identificador y título

ADR-001 — Adopción de una arquitectura de microservicios para el Portal de Clientes.

## Estado

Aceptada.

## Implementación en la rama de integración

El backend integra cinco servicios en un único repositorio. El [Gateway](../../gateway/src/app.ts) enruta el inicio, la renovación y el cierre de sesión, además de `GET /customers/me` y `GET /catalog/products`. La actualización `PATCH /customers/me` se realiza directamente en [Customers](../../services/customers-service/src/infrastructure/http/routes/customer.routes.ts) por el puerto 3002. Orders y Requests exponen sus operaciones por los puertos 3005 y 3004, respectivamente. El flujo con frontend describe el diseño objetivo.

## Contexto y problema

El README inicial (sección 6) plantea evaluar una arquitectura con componentes de frontend, backend/API, lógica de aplicación, dominio y persistencia, pero aún no se había decidido formalmente cómo organizarla. El sistema debe separar claramente la presentación, las reglas de negocio y el acceso a datos (RT: «Definir una arquitectura que separe las responsabilidades de presentación, lógica de negocio y acceso a datos»). Además, las épicas del README inicial (acceso, catálogo, pedidos, solicitudes) son dominios con ritmos de cambio y niveles de uso distintos, y el equipo necesita trabajar en paralelo sin que el avance de una parte bloquee a las demás.

El uso de microservicios es, además, una restricción del proyecto académico de Desarrollo de Software III.

## Decisión de diseño original

Se adopta una arquitectura de microservicios. Cada servicio corresponde a un dominio del negocio, contiene su propia lógica de aplicación y de dominio, y es el único dueño de su base de datos.

En el diseño objetivo, el frontend no se comunica directamente con los servicios, sino a través de un API Gateway que valida el token de acceso, aplica la autorización y enruta cada Query o Action al servicio responsable. Dentro de cada servicio se conserva la separación en capas de aplicación, dominio y persistencia, de modo que las reglas de negocio siguen aisladas de los detalles de infraestructura. Los servicios se comunican de forma sincrónica mediante API REST en esta primera fase.

Flujo general: Cliente (navegador) → Frontend → API Gateway → Microservicio → base de datos propia del microservicio.

**Tabla 1. Microservicios del Portal de Clientes**

| Servicio | Responsabilidad | Operaciones (Queries y Actions) | Épica |
| --- | --- | --- | --- |
| Autenticación | Inicio de sesión, emisión y renovación de tokens | LoginCustomer (Action) | EP-01 |
| Clientes | Perfil y datos del cliente | GetCustomerProfile (Query); UpdateCustomerProfile (Action) | EP-02 |
| Catálogo | Productos e información comercial | GetProductCatalog (Query) | EP-03 |
| Pedidos | Historial y estado de los pedidos | GetCustomerOrders, GetOrderStatus (Queries) | EP-04 |
| Solicitudes | Registro de solicitudes de servicio | CreateCustomerRequest (Action) | EP-05 |

*Nota.* Elaboración propia a partir de las épicas, Queries y Actions del README inicial. La correspondencia entre servicios y épicas es una propuesta de partida.

## Alternativas consideradas

Como la arquitectura de microservicios es una restricción del proyecto, las siguientes alternativas se documentan como referencia de lo que se evaluó y por qué no se adoptaron.

**(a) Monolito en capas (N-tier):** es más simple de desplegar y operar, y fue la opción inicial del README inicial. Se descarta porque todos los dominios se despliegan y escalan juntos, y porque cualquier cambio obliga a volver a desplegar todo el sistema.

**(b) Monolito modular:** conserva un solo despliegue con módulos internos separados; es un punto intermedio, pero no permite escalado ni despliegue independiente por dominio.

**(c) Arquitectura hexagonal dentro de un monolito:** aísla mejor el dominio mediante puertos y adaptadores, pero no resuelve el despliegue independiente; puede aplicarse más adelante dentro de cada servicio.

## Consecuencias

**Positivas:** cada servicio puede desarrollarse, desplegarse y escalarse de forma independiente; por ejemplo, el catálogo, que se consulta con mucha frecuencia, puede escalar sin afectar a los pedidos. Cada integrante o pareja puede responsabilizarse de uno o más servicios, y un fallo en un servicio no tiene por qué dejar fuera de línea todo el portal. Se favorece además la mantenibilidad (RNF-05), que Bass et al. (2021) describen como una de las tácticas para aumentar la modificabilidad de un sistema al separar la interfaz de la implementación.

**Negativas:** aumenta la complejidad operativa (varios despliegues, comunicación entre servicios, monitoreo), aparecen problemas de consistencia entre bases de datos distintas y las llamadas por red agregan latencia y posibles puntos de fallo (Newman, 2021). Para mitigarlo, el equipo usará contenedores (Docker), un único repositorio (monorepo) y comunicación REST sencilla en esta primera fase. Si la complejidad superara la capacidad del equipo, convendría revisar esta decisión.

## Requerimientos relacionados

RT (separación de responsabilidades); EP-01 a EP-06; RNF-05 (mantenibilidad).

## ADR relacionados

- [ADR-002 — Tecnologías de frontend y backend](ADR-002-tecnologias-frontend-backend.md)
- [ADR-003 — PostgreSQL por servicio](ADR-003-postgresql.md)
- [ADR-004 — Autenticación y autorización](ADR-004-autenticacion-autorizacion.md)

## Referencias

Bass, L., Clements, P., & Kazman, R. (2021). *Software architecture in practice* (4.ª ed.). Addison-Wesley Professional.

Newman, S. (2021). *Building microservices: Designing fine-grained systems* (2.ª ed.). O'Reilly Media.

Nygard, M. T. (2011, 15 de noviembre). *Documenting architecture decisions*. Cognitect Blog. https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions
