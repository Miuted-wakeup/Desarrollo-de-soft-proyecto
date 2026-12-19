# ADR-002: Selección de las tecnologías de frontend y backend

Proyecto: Mapromet (portal-clientes-plasticos) · Universidad del Valle, Tecnología en Desarrollo de Software · Desarrollo de Software III

Autores: Shannel Bejarano, Juan Esteban Campiño, Gustavo Salazar Urrutia, Simon Sepulveda Velasco y Jhon Deibyd Tabares Huertas · Fecha: 31 de octubre de 2026

## Identificador y título

ADR-002 — Frontend en React con TypeScript y microservicios en Node.js con Express y TypeScript.

## Estado

Aceptada.

## Implementación en la rama de integración

La entrega incluye el backend con Node.js 22, Express y TypeScript. El [Dockerfile](../../Dockerfile) construye el componente seleccionado y [Compose](../../docker-compose.yml) inicia los servicios. React con TypeScript es la opción elegida para una fase posterior. La interfaz Swagger de Customers sirve para explorar la API.

## Contexto y problema

El README inicial deja «por definir» las tecnologías de frontend, backend y base de datos (sección 10), y exige definir un formato estándar de Queries (GetCustomerProfile, GetProductCatalog, GetCustomerOrders, GetOrderStatus) y Actions (LoginCustomer, UpdateCustomerProfile, CreateCustomerRequest) para la comunicación entre componentes (sección 9). El equipo necesita un stack que permita implementar rápidamente esas operaciones en varios servicios, que sea abordable por cinco estudiantes con distintos niveles de experiencia, y que facilite cumplir la usabilidad (RNF-03) y la compatibilidad con navegadores y dispositivos (RNF-06).

Esta decisión se toma dentro de la arquitectura de microservicios definida en el ADR-001.

## Decisión de diseño original

Se construirá el frontend como una aplicación de una sola página (SPA) con React y TypeScript, que consumirá una API REST a través del API Gateway. Cada microservicio se construirá con Node.js, el framework Express y TypeScript, exponiendo un endpoint HTTP por cada Query o Action definida en el README (por ejemplo, `GET /customers/me` para GetCustomerProfile, o `POST /auth/login` para LoginCustomer), que el API Gateway enruta al servicio responsable. Los servicios se empaquetarán en contenedores Docker y compartirán tipos y librerías comunes dentro de un único repositorio.

## Alternativas consideradas

**Frontend:** Angular (más estructurado, pero con una curva de aprendizaje más alta para un equipo que recién inicia) y Vue (más liviano, pero con menos ejemplos y documentación en el contexto del curso). Se prefirió React por su adopción amplia y la abundancia de material de aprendizaje.

**Backend:** Java con Spring Boot (robusto y usado en entornos empresariales, pero con una configuración inicial más pesada para el alcance de este proyecto) y Python con Django (desarrollo rápido, pero introduce un segundo lenguaje distinto al del frontend). Se prefirió Node.js con Express porque permite usar TypeScript en todo el proyecto, reduciendo el cambio de contexto entre frontend y servicios para el equipo.

## Consecuencias

**Positivas:** un solo lenguaje (TypeScript) en todo el proyecto simplifica la incorporación de los cinco integrantes y permite compartir tipos de datos entre frontend y servicios; Express facilita mapear cada Query y Action a una ruta propia, lo que mantiene ordenado cada microservicio y el API Gateway.

**Negativas:** Node.js no es la opción más adecuada para tareas que exigen mucho procesamiento intensivo en el servidor (no es el caso de este portal); además, el ecosistema de paquetes de Node cambia con frecuencia, por lo que el equipo deberá fijar versiones y revisar dependencias periódicamente en cada servicio, y mantener actualizadas las imágenes de los contenedores.

## Requerimientos relacionados

RNF-03 (usabilidad); RNF-06 (compatibilidad); sección 9 del README inicial (Queries y Actions).

## ADR relacionados

- [ADR-001 — Arquitectura de microservicios](ADR-001-arquitectura-microservicios.md)
- [ADR-003 — PostgreSQL por servicio](ADR-003-postgresql.md)
- [ADR-004 — Autenticación y autorización](ADR-004-autenticacion-autorizacion.md)

## Referencias

Nygard, M. T. (2011, 15 de noviembre). *Documenting architecture decisions*. Cognitect Blog. https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions
