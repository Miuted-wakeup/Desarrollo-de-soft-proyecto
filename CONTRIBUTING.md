# Contribuir a Mapromet

Un repositorio, servicios independientes. Las ramas de trabajo se integran por pull request; no hacer push directo a main. Las decisiones aceptadas están en docs/adr y el contrato implementado en docs/contracts.

Para el trabajo de Esteban: rama esteban/mapromet-auth-gateway, autor y cuenta de publicación Esteban4-CRo. Antes de publicar: gh api user --jq .login. Nunca configurar tokens en archivos del proyecto. No cambiar la identidad Git global.

Ejecutar npm ci, npm run generate, npm run build, npm run typecheck y npm test. Para persistencia usar exclusivamente TEST_DATABASE_URL sobre una base terminada en _test; ver docs/operacion.md. Adjuntar evidencia al PR y relacionar las claves Jira. Una prueba con mocks no sustituye la prueba de persistencia.

Auth/Gateway: Esteban. Customers/Catalog: Gustavo. Orders/Requests: Shannel. Infraestructura e integración: Jhon. Backlog: Simón. No cerrar trabajo de otro responsable con una estructura vacía.

Customers ya existe en la rama gustavo. Integrar su PR conservando su historial y adaptar al workspace; el directorio base de esta rama solo prepara T3T1-53. La compatibilidad se prueba contra su app existente, no se reescribe su dominio.
