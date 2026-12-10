# 4. ADR-003: Selección del motor de base de datos

Fuente: [registro original](ADR_Portal_Clientes_Plasticos_Microservicios.pdf), 31 de octubre de 2026. Separación documental de T3T1-17; se conservan las decisiones aceptadas. Las figuras y tablas diagramadas se consultan en el PDF original.

## Identificador y título

ADR-003 — PostgreSQL como motor de base de datos relacional, con una base de datos por
microservicio.

## Contexto y problema

La información del portal es, en su mayoría, relacional y con integridad referencial importante:
un cliente tiene un perfil, hace pedidos, cada pedido tiene un estado y cada solicitud pertenece
a un cliente. El RNF-07 exige explícitamente que «un cliente no pueda acceder a información
perteneciente a otros clientes», y el RF-05 exige consultar el estado de los pedidos de forma
confiable, lo que requiere transacciones consistentes al actualizar ese estado. Además, en una
arquitectura de microservicios cada servicio debe ser dueño de sus datos para poder
evolucionar y desplegarse de forma independiente.

## Decisión tomada

Se usará PostgreSQL como motor de base de datos del Portal de Clientes. Cada microservicio
tendrá su propia base de datos (o esquema independiente) y ningún servicio accederá
directamente a los datos de otro; la información se intercambia solo mediante la API del
servicio dueño. Cada servicio accederá a su base desde su capa de persistencia mediante un
ORM (object-relational mapper) que facilite mapear las entidades del dominio (Cliente,
Pedido, Producto, Solicitud) a tablas relacionales.

## Alternativas consideradas

MySQL: motor relacional igualmente viable y muy extendido, descartado solo por preferencia
del equipo y por las funciones adicionales de PostgreSQL mencionadas abajo. MongoDB
(NoSQL documental): ofrece flexibilidad para catálogos con atributos variables, pero

complica mantener la integridad referencial entre clientes, pedidos y solicitudes, y no ofrece de
forma nativa un mecanismo equivalente a la seguridad a nivel de fila que exige el RNF-07.
SQLite: adecuado para pruebas locales, pero no está pensado para un entorno de producción
con múltiples usuarios concurrentes. Una única base de datos compartida por todos los
servicios: es más simple, pero genera acoplamiento entre servicios y contradice el despliegue
independiente que motiva el ADR-001.

## Consecuencias

Positivas: PostgreSQL ofrece transacciones ACID dentro de cada servicio, lo que da
consistencia al actualizar el estado de un pedido; además incluye seguridad a nivel de fila
(Row-Level Security), una función que puede usarse directamente para reforzar, a nivel de
base de datos, que un cliente solo vea sus propios registros (RNF-07), más allá de los controles
que ya apliquen los servicios. Cada servicio puede evolucionar su esquema de forma
independiente. Es software libre, con una comunidad amplia y buena integración con Node.js.
Negativas: ya no es posible una transacción ACID que abarque varios servicios, por lo que los
procesos que involucren datos de más de un servicio requerirán consistencia eventual o
patrones como Saga (Newman, 2021). Cualquier cambio en el esquema de tablas requiere
migraciones controladas en cada base, lo que exige más disciplina del equipo que una base de
datos sin esquema fijo.

## Estado

Aceptada. Satisface el requerimiento técnico de selección del motor de base de datos (sección
4.3) y el requerimiento no funcional de protección de datos (RNF-07).
