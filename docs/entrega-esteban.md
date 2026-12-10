# Mi entrega para Mapromet

Publico con mi cuenta: **Esteban4-CRo**. Repositorio: `Miuted-wakeup/Desarrollo-de-soft-proyecto`. Rama: `esteban/mapromet-auth-gateway`. Implemento la arquitectura de microservicios acordada en ADR-001: cinco servicios de dominio y un API Gateway. Publico Auth y Gateway en repositorios independientes; el código de esta rama queda como antecedente de extracción.

## Ubicaciones vigentes

- [Auth Service](https://github.com/Esteban4-CRo/mapromet-auth-service): credenciales, sesiones, PostgreSQL y migraciones propias.
- [API Gateway](https://github.com/Esteban4-CRo/mapromet-api-gateway): enrutamiento HTTP y validación de JWT.

Los paths de código y las pruebas citados más abajo describen la entrega original de esta rama. Mantengo las versiones vigentes y sus resultados de CI en los repositorios separados.

## Cobertura de las 32 asignaciones de Jira

Agrupo mis tareas sin contar una historia y sus subtareas como funciones independientes. «Implementado» significa código y evidencia disponibles en esta rama; el cierre de Jira requiere revisión del equipo.

| Jira | Entrega concreta | Estado de entrega |
| --- | --- | --- |
| T3T1-17 | ADRs separados, revisión de propiedad de datos y contrato | Documentación lista; archivos de Drive verificados |
| T3T1-18 | ADR-001 conserva microservicios y Gateway; ADR-006 registra repositorios separados | Preparado para revisión |
| T3T1-19 | ADR-002 conserva React/TypeScript y Node/Express/TypeScript | Preparado para revisión |
| T3T1-20 | ADR-003 conserva PostgreSQL y propiedad por servicio; Auth sin FK externa | Preparado para revisión |
| T3T1-21 | ADR-004 conserva JWT, RBAC y bcrypt; detalles en ADR-005 | Preparado para revisión |
| T3T1-22 | Cuatro archivos individuales y enlaces en docs/adr/README.md | Cuatro ADRs existentes en Drive verificados |
| T3T1-45 | Épica de acceso y seguridad cubierta por Auth y Gateway | Revisión e integración pendientes |
| T3T1-53 | Repositorios independientes de Auth y Gateway; README, Docker y CI propios | Implementado |
| T3T1-76 | src, tests y configuración propios en cada repositorio de mi responsabilidad | Implementado |
| T3T1-77 | Nombres, puertos, scripts, lockfile y configuración | Implementado |
| T3T1-78 | Guía reproducible de instalación y ejecución | Implementado |
| T3T1-54 | Preparación de aplicaciones y contrato de salud | Auth/Gateway listos; otros responsables integran su código |
| T3T1-79 | API Gateway y Auth con Express y TypeScript | Implementado |
| T3T1-80 | Compilación, typecheck y arranque independientes por repositorio | Implementado |
| T3T1-81 | GET /health uniforme y /ready de Auth | Contrato implementado; Jhon valida entorno colectivo |
| T3T1-58 | Contratos REST y OpenAPI | Implementado; aceptación del equipo pendiente |
| T3T1-91 | Rutas de ACT-AUTH-01/02/03 y QRY-CLI-01 | Implementado |
| T3T1-92 | Errores, JWT sub/role, RBAC y propagación segura | Implementado |
| T3T1-93 | Seeds A/B/admin con UUIDs compatibles con Gustavo | Preparado; acuerdo colectivo pendiente |
| T3T1-59 | Login con PostgreSQL, Prisma, bcrypt y JWT | Implementado y probado |
| T3T1-94 | Búsqueda de usuario y validación bcrypt | Implementado y probado |
| T3T1-95 | Estado de cuenta, cinco fallos y bloqueo temporal | Implementado y probado; política documentada |
| T3T1-96 | Emisión JWT y rechazo uniforme de credenciales | Implementado y probado |
| T3T1-60 | Renovación y logout | Implementado y probado |
| T3T1-97 | Refresh almacenado como SHA-256 y con expiración | Implementado y probado |
| T3T1-98 | Rotación atómica; solo una renovación concurrente gana | Implementado en PostgreSQL y probado |
| T3T1-99 | Revocación de refresh al salir; access vence hasta en 15 minutos | Implementado y probado |
| T3T1-62 | Gateway con rutas permitidas y protección | Implementado y probado |
| T3T1-103 | Login público y perfil propio por JWT | Implementado; compatibilidad con Customers comprobada |
| T3T1-104 | Firma, HS256, emisor, audiencia, expiración y rol | Implementado y probado |
| T3T1-105 | Bearer original; eliminación de identidad externa | Implementado y probado |
| T3T1-111 | Reenvío de GET /catalog/products y query | Implementado; Catalog real depende de Gustavo |

## Evidencia y límites

- `tests/auth.test.ts`: credenciales, cuentas bloqueadas/inactivas, bloqueo temporal, rotación, logout, validación, salud y límites HTTP.
- `tests/auth.postgres.test.ts`: migración real, persistencia, renovación concurrente, fallos concurrentes y revocación/expiración con otra instancia del repositorio.
- `tests/gateway.test.ts`: JWT, permisos, cabeceras falsas, rutas, query de catálogo, timeouts y redirecciones.
- `tests/customers.compat.test.ts`: login por Auth → Gateway → aplicación real de Customers de la rama `gustavo`, usando repositorio de perfiles de prueba en memoria. Comprueba compatibilidad de contratos y aislamiento A/B; no pretende ser una prueba de la base de datos de Customers.
- `.github/workflows/ci.yml`: instalación reproducible, generación Prisma, migración PostgreSQL, compilación, typecheck, pruebas, auditoría y construcción Docker.

La prueba de compatibilidad se ejecuta con `CUSTOMERS_APP_PATH` apuntando al módulo compilado `dist/infrastructure/http/app.js` de una copia de la rama gustavo. Sin esa variable, el suite la marca explícitamente como omitida. La persistencia requiere `TEST_DATABASE_URL`; CI la proporciona.

No modifiqué `database/V1_MER.sql`: contiene relaciones interservicio señaladas por el informe original. Auth usa una migración propia sin esas FKs; no se aplica el MER general como instalador del servicio. Corregir globalmente los otros dominios requiere coordinación con sus responsables.

## Organización de GitHub Projects

[Proyecto personal de Esteban](https://github.com/users/Esteban4-CRo/projects/3): nueve bloques de entrega con las 32 claves Jira, prioridad, área, estado y dependencia externa. GitHub impide vincular formalmente un proyecto de Esteban a un repositorio cuyo dueño es Miuted-wakeup; las referencias y el PR permiten navegar al código sin crear un repositorio duplicado. Mantengo las tareas de Jira abiertas hasta la revisión del equipo.

## Validación de mi entrega

Ejecuté 20 pruebas locales, incluidas persistencia en PostgreSQL y compatibilidad con Customers de Gustavo. Comprobé compilación, TypeScript, formato y auditoría de dependencias: cero vulnerabilidades. Construí los contenedores y verifiqué login, renovación, rechazo de replay y logout mediante Gateway → Auth → PostgreSQL. El primer CI de GitHub también terminó correctamente.

Documenté los acuerdos nuevos en ADR-005 para revisarlos con el equipo.
