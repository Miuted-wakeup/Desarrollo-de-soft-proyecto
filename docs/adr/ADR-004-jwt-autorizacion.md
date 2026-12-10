# 5. ADR-004: Estrategia de autenticación y autorización

Fuente: [registro original](ADR_Portal_Clientes_Plasticos_Microservicios.pdf), 31 de octubre de 2026. Separación documental de T3T1-17; se conservan las decisiones aceptadas. Las figuras y tablas diagramadas se consultan en el PDF original.

## Identificador y título

ADR-004 — Autenticación con JSON Web Tokens (JWT) y autorización basada en roles
(RBAC), validadas en el API Gateway.

## Contexto y problema


El RF-01 exige que los clientes inicien sesión de forma segura; el RF-07 exige que los usuarios
autorizados administren la información según su rol; y el RNF-01 exige proteger las
credenciales y restringir el acceso según roles y permisos. Como el frontend (ADR-002) es una
SPA separada de los servicios y se comunica con ellos mediante una API REST, y como el
backend está dividido en varios microservicios (ADR-001), se necesita un mecanismo de
autenticación que no dependa de sesiones ligadas a un único servidor.

## Decisión tomada

Se usará autenticación basada en JSON Web Tokens (JWT), siguiendo el estándar de la IETF
descrito en el RFC 7519 (Jones et al., 2015). Al iniciar sesión (LoginCustomer), el servicio de
autenticación valida las credenciales, genera un token firmado con los datos del usuario
(identificador y rol) y lo devuelve al frontend, que lo adjunta en cada solicitud siguiente. El
API Gateway valida el token en cada solicitud y reenvía a los servicios internos la identidad y
el rol del usuario. La autorización se implementa con control de acceso basado en roles
(RBAC), con al menos dos roles iniciales —cliente y usuario interno (administrador)—
verificados antes de ejecutar la operación, y cada servicio comprueba además que el
identificador del cliente autenticado coincida con el de los datos solicitados, para cumplir el
RNF-07. Las contraseñas se almacenarán con una función de hash robusta (bcrypt) y nunca en
texto plano, siguiendo las recomendaciones de la Guía de prevención de autenticación de
OWASP.

## Alternativas consideradas

Sesiones de servidor con cookies: es una alternativa más sencilla de implementar, pero exige
mantener el estado de la sesión en el servidor o en un almacén compartido entre todos los
servicios, lo que encaja peor con la separación frontend/servicios y con la arquitectura de
microservicios elegidas en las ADR-001 y ADR-002. OAuth2 / OpenID Connect con un
proveedor de identidad externo: es un estándar más robusto y delega buena parte de la
seguridad en un tercero, pero añade una complejidad operativa (registrar la aplicación,
gestionar un proveedor de identidad) que no se justifica para un portal propio de la empresa sin

sistemas de identidad existentes que integrar; se deja como una evolución posible si la empresa
ya cuenta con un proveedor de identidad corporativo.

## Consecuencias

Positivas: al ser un esquema sin estado (stateless), ningún servicio necesita recordar quién
inició sesión ni consultar un almacén de sesiones compartido, lo que simplifica el despliegue y
encaja con los microservicios de la Figura 1; es un estándar documentado (RFC 7519) y
ampliamente soportado en el ecosistema de Node.js elegido en la ADR-002. Negativas:
revocar un token antes de que expire es más difícil que cerrar una sesión de servidor, por lo
que se usarán tiempos de expiración cortos para el token de acceso, complementados con un
token de renovación; además, la clave con la que se firman los tokens debe gestionarse con
cuidado (como un secreto, fuera del código) y compartirse de forma segura entre el servicio de
autenticación y el API Gateway, porque su filtración comprometería la autenticación de todo el
sistema.

## Estado

Aceptada. Satisface el RF-01, el RF-07, el RNF-01 y el RNF-07, y el requerimiento técnico de
definir un mecanismo seguro de autenticación y autorización (sección 4.3).
