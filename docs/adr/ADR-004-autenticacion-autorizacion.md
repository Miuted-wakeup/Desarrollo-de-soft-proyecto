# ADR-004: Estrategia de autenticación y autorización

Proyecto: Mapromet (portal-clientes-plasticos) · Universidad del Valle, Tecnología en Desarrollo de Software · Desarrollo de Software III

Autores: Shannel Bejarano, Juan Esteban Campiño, Gustavo Salazar Urrutia, Simon Sepulveda Velasco y Jhon Deibyd Tabares Huertas · Fecha: 31 de octubre de 2026

## Identificador y título

ADR-004 — Autenticación con JSON Web Tokens (JWT) y autorización basada en roles (RBAC), con controles en el Gateway y los servicios.

## Estado

Aceptada.

## Implementación en la rama de integración

[Auth](../../services/auth-service/src/auth.ts) compara la contraseña con su hash bcrypt y entrega un JWT de acceso y un token de renovación. El [Gateway](../../gateway/src/app.ts) valida el acceso a las consultas protegidas que enruta y reenvía el encabezado `Authorization`. El inicio de sesión es público.

En modo JWT, [Customers](../../services/customers-service/src/infrastructure/http/middlewares/auth.middleware.ts) verifica el token y exige el rol `cliente` para consultar o actualizar el perfil. El [controlador](../../services/customers-service/src/infrastructure/http/controllers/customer-profile.controller.ts) obtiene el identificador de `req.auth.userId`. Si falta un token válido, responde con 401. Si el rol carece de permiso, responde con 403.

## Contexto y problema

El RF-01 exige que los clientes inicien sesión de forma segura; el RF-07 exige que los usuarios autorizados administren la información según su rol; y el RNF-01 exige proteger las credenciales y restringir el acceso según roles y permisos. Como el frontend previsto (ADR-002) es una SPA separada de los servicios y se comunica con ellos mediante una API REST, y como el backend está dividido en varios microservicios (ADR-001), se necesita un mecanismo de autenticación que no dependa de sesiones ligadas a un único servidor.

## Decisión de diseño original

Se usará autenticación basada en JSON Web Tokens (JWT), siguiendo el estándar de la IETF descrito en el RFC 7519 (Jones et al., 2015). Al iniciar sesión (LoginCustomer), el servicio de autenticación valida las credenciales, genera un token firmado con los datos del usuario (identificador y rol) y lo devuelve al frontend, que lo adjunta en cada solicitud siguiente. En las rutas protegidas que gestiona, el API Gateway valida y reenvía el token al servicio responsable.

La autorización se implementa con control de acceso basado en roles (RBAC), con al menos dos roles iniciales —cliente y usuario interno (administrador)— verificados antes de ejecutar la operación, y cada servicio comprueba además que el identificador del cliente autenticado coincida con el de los datos solicitados, para cumplir el RNF-07. Las contraseñas se almacenarán con una función de hash robusta (bcrypt) y nunca en texto plano, siguiendo las recomendaciones de la Guía de prevención de autenticación de OWASP.

## Alternativas consideradas

**Sesiones de servidor con cookies:** es una alternativa más sencilla de implementar, pero exige mantener el estado de la sesión en el servidor o en un almacén compartido entre todos los servicios, lo que encaja peor con la separación frontend/servicios y con la arquitectura de microservicios elegidas en los ADR-001 y ADR-002.

**OAuth2 / OpenID Connect con un proveedor de identidad externo:** es un estándar más robusto y delega buena parte de la seguridad en un tercero, pero añade una complejidad operativa (registrar la aplicación, gestionar un proveedor de identidad) que no se justifica para un portal propio de la empresa sin sistemas de identidad existentes que integrar; se deja como una evolución posible si la empresa ya cuenta con un proveedor de identidad corporativo.

## Consecuencias

**Positivas:** los servicios pueden verificar el JWT de acceso sin consultar Auth en cada petición. Auth sí conserva el hash, la caducidad y el estado de revocación de los [tokens de renovación](../../services/auth-service/prisma/schema.prisma), lo que simplifica el despliegue y encaja con la arquitectura de microservicios; es un estándar documentado (RFC 7519) y ampliamente soportado en el ecosistema de Node.js elegido en el ADR-002.

**Negativas:** revocar un token antes de que expire es más difícil que cerrar una sesión de servidor, por lo que se usarán tiempos de expiración cortos para el token de acceso, complementados con un token de renovación; además, la clave con la que se firman los tokens debe gestionarse con cuidado (como un secreto, fuera del código) y compartirse de forma segura entre Auth, el Gateway y los servicios que verifican el JWT, porque su filtración comprometería la autenticación de todo el sistema.

## Requerimientos relacionados

RF-01 (inicio de sesión seguro); RF-07 (administración por rol); RNF-01 (seguridad); RNF-07 (protección de datos).

## ADR relacionados

- [ADR-001 — Arquitectura de microservicios](ADR-001-arquitectura-microservicios.md)
- [ADR-002 — Tecnologías de frontend y backend](ADR-002-tecnologias-frontend-backend.md)
- [ADR-003 — PostgreSQL por servicio](ADR-003-postgresql.md)

## Referencias

Jones, M., Bradley, J., & Sakimura, N. (2015, mayo). *JSON Web Token (JWT)* (RFC 7519). Internet Engineering Task Force. https://www.rfc-editor.org/rfc/rfc7519

Nygard, M. T. (2011, 15 de noviembre). *Documenting architecture decisions*. Cognitect Blog. https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions

OWASP Foundation. (s. f.). *Authentication cheat sheet*. OWASP Cheat Sheet Series. https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html
