# ADR-003: Selección del motor de base de datos

Proyecto: Mapromet (portal-clientes-plasticos) · Universidad del Valle, Tecnología en Desarrollo de Software · Desarrollo de Software III

Autores: Shannel Bejarano, Juan Esteban Campiño, Gustavo Salazar Urrutia, Simon Sepulveda Velasco y Jhon Deibyd Tabares Huertas · Fecha: 31 de octubre de 2026

## Identificador y título

ADR-003 — PostgreSQL como motor de base de datos relacional, con una base de datos por microservicio.

## Estado

Aceptada.

## Implementación en la rama de integración

[Docker Compose](../../docker-compose.yml) inicia una instancia de PostgreSQL 16. El [script de inicialización](../../infrastructure/postgres/init/01-create-databases.sql) crea cinco bases independientes: `auth_db`, `clientes_db`, `catalogo_db`, `pedidos_db` y `solicitudes_db`. Los servicios usan Prisma y comparten credenciales en el entorno local. La separación de bases no implica aislamiento de permisos por cuenta.

En [Customers](../../services/customers-service/prisma/schema.prisma), el esquema `clientes` contiene las tablas `clientes` y `direcciones`. La clave foránea `cliente_id` vincula cada dirección con su cliente. El campo único `usuario_id` identifica la cuenta de Auth sin una clave foránea entre bases. La aplicación controla el acceso al perfil. La seguridad por fila se contempla como refuerzo futuro.

## Contexto y problema

La información del portal es, en su mayoría, relacional y con integridad referencial importante: un cliente tiene un perfil, hace pedidos, cada pedido tiene un estado y cada solicitud pertenece a un cliente. El RNF-07 exige explícitamente que «un cliente no pueda acceder a información perteneciente a otros clientes», y el RF-05 exige consultar el estado de los pedidos de forma confiable, lo que requiere transacciones consistentes al actualizar ese estado. Además, en una arquitectura de microservicios (ADR-001) cada servicio debe ser dueño de sus datos para poder evolucionar y desplegarse de forma independiente.

## Decisión de diseño original

Se usará PostgreSQL como motor de base de datos del Portal de Clientes. Cada microservicio tendrá su propia base de datos (o esquema independiente) y ningún servicio accederá directamente a los datos de otro; la información se intercambia solo mediante la API del servicio dueño. Cada servicio accederá a su base desde su capa de persistencia mediante un ORM (object-relational mapper) que facilite mapear las entidades del dominio (Cliente, Pedido, Producto, Solicitud) a tablas relacionales.

## Alternativas consideradas

**MySQL:** motor relacional igualmente viable y muy extendido, descartado solo por preferencia del equipo y por las funciones adicionales de PostgreSQL mencionadas en las consecuencias.

**MongoDB (NoSQL documental):** ofrece flexibilidad para catálogos con atributos variables, pero complica mantener la integridad referencial entre clientes, pedidos y solicitudes.

**SQLite:** adecuado para pruebas locales, pero no está pensado para un entorno de producción con múltiples usuarios concurrentes.

**Una única base de datos compartida por todos los servicios:** es más simple, pero genera acoplamiento entre servicios y contradice el despliegue independiente que motiva el ADR-001.

## Consecuencias

**Positivas:** PostgreSQL ofrece transacciones ACID dentro de cada servicio, lo que da consistencia al actualizar el estado de un pedido; además incluye seguridad a nivel de fila (Row-Level Security), una función que puede usarse directamente para reforzar, a nivel de base de datos, que un cliente solo vea sus propios registros (RNF-07), más allá de los controles que ya apliquen los servicios. Cada servicio puede evolucionar su esquema de forma independiente. Es software libre, con una comunidad amplia y buena integración con Node.js.

**Negativas:** las transacciones locales no abarcan varias bases de datos, por lo que los procesos que involucren datos de más de un servicio requerirán consistencia eventual o patrones como Saga (Newman, 2021). Cualquier cambio en el esquema de tablas requiere migraciones controladas en cada base, lo que exige más disciplina del equipo que una base de datos sin esquema fijo.

## Requerimientos relacionados

RF-04, RF-05 (pedidos y su estado); RNF-07 (protección de datos).

## ADR relacionados

- [ADR-001 — Arquitectura de microservicios](ADR-001-arquitectura-microservicios.md)
- [ADR-002 — Tecnologías de frontend y backend](ADR-002-tecnologias-frontend-backend.md)
- [ADR-004 — Autenticación y autorización](ADR-004-autenticacion-autorizacion.md)

## Referencias

Newman, S. (2021). *Building microservices: Designing fine-grained systems* (2.ª ed.). O'Reilly Media.

Nygard, M. T. (2011, 15 de noviembre). *Documenting architecture decisions*. Cognitect Blog. https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions
