# Portal de Clientes – Mapromet

**Portal de gestión y consulta para clientes de una empresa fabricante y comercializadora de productos plásticos.**

## 1. Descripción del proyecto

El Portal de Clientes de Mapromet es una solución de software orientada a centralizar y mejorar la interacción entre la empresa y sus clientes.

El proyecto busca ofrecer un sistema desde el cual los clientes puedan autenticarse, consultar y actualizar su información personal, explorar el catálogo de productos, consultar sus pedidos y registrar solicitudes de servicio.

La solución se desarrolla bajo una **arquitectura orientada a microservicios**, con servicios independientes por contexto funcional, bases de datos separadas, autenticación mediante JWT y un API Gateway para centralizar determinadas operaciones.

El repositorio contiene actualmente la implementación backend de los microservicios y su infraestructura Docker. La interfaz frontend todavía no se encuentra implementada en esta versión.

### Objetivo general

Desarrollar una solución digital que centralice las operaciones de consulta y gestión de los clientes de Mapromet, aplicando principios de arquitectura de software, separación de responsabilidades y comunicación entre microservicios.

### Funcionalidades implementadas

- Autenticación de usuarios mediante correo electrónico y contraseña.
- Emisión y renovación de tokens de acceso.
- Consulta y actualización del perfil del cliente.
- Consulta del catálogo de productos y categorías.
- Consulta del historial de pedidos del cliente autenticado.
- Consulta del estado e historial de un pedido propio.
- Registro y consulta de solicitudes de clientes.
- Control de acceso mediante roles y validación de identidad.
- Verificación de disponibilidad de servicios y bases de datos.

## 2. Integrantes del equipo

| Integrante | Usuario de GitHub |
|---|---|
| Shannel Bejarano | [Nel10](https://github.com/Nel10) |
| Juan Esteban Campiño | [Esteban4-CRo](https://github.com/Esteban4-CRo) |
| Gustavo Salazar Urrutia | [Miuted-wakeup](https://github.com/Miuted-wakeup) |
| Simon Sepulveda Velasco | [Sepul11](https://github.com/Sepul11) |
| Jhon Deibyd Tabares Huertas | [JhonDeibydTabares](https://github.com/JhonDeibydTabares) |

## 3. Alcance de la solución

La implementación backend está organizada en cinco microservicios:

| Microservicio | Responsabilidad |
|---|---|
| Auth Service | Autenticación, emisión, renovación y cierre de sesiones. |
| Customers Service | Consulta y actualización del perfil del cliente. |
| Catalog Service | Consulta de productos y categorías. |
| Orders Service | Consulta de pedidos e historial de estados. |
| Requests Service | Registro y consulta de solicitudes de servicio. |

El API Gateway centraliza las operaciones de autenticación, consulta del perfil y consulta del catálogo. Orders y Requests se encuentran desplegados como servicios independientes con acceso mediante sus propios puertos.

**Consideraciones de alcance:**

- El frontend no está implementado en esta versión.
- Las operaciones administrativas no están expuestas como funcionalidades completas.
- No todas las operaciones de los microservicios están integradas en el Gateway.
- Los servicios de pedidos y solicitudes tienen endpoints propios.
- Las bases de datos están separadas por contexto funcional.

## 4. Documentación del proyecto

Los documentos académicos y técnicos se encuentran organizados dentro del directorio `docs/`, junto con la carpeta `JobStories/` y los archivos del modelo de datos.

### 4.1. Documento maestro

Documento central del proyecto que reúne su contexto, objetivos, alcance, participantes, requerimientos, arquitectura y demás elementos de planificación.

- [Documento maestro – PDF](docs/master/Portal-de-Clientes-Mapromet.pdf)
- [Documento maestro – DOCX](docs/master/Portal-de-Clientes-Mapromet.docx)

### 4.2. Requerimientos y análisis

Documento de análisis de los objetivos que buscan alcanzar los usuarios al interactuar con el sistema.

- [JTBD – Portal de Clientes](docs/requirements/JTBD-Portal-de-Clientes-Mapromet.docx)

### 4.3. Job Stories

Historias orientadas a describir las necesidades de los usuarios, sus contextos y los resultados esperados.

- [JS-01 – Inicio de sesión](JobStories/JS-01-inicio-sesion.md)
- [JS-02 – Consultar perfil](JobStories/JS-02-consultar-perfil.md)
- [JS-03 – Actualizar perfil](JobStories/JS-03-actualizar-perfil.md)
- [JS-04 – Catálogo de productos](JobStories/JS-04-catalogo-productos.md)
- [JS-05 – Historial de pedidos](JobStories/JS-05-historial-pedidos.md)
- [JS-06 – Estado de pedidos](JobStories/JS-06-estado-pedidos.md)
- [JS-07 – Registrar solicitudes](JobStories/JS-07-registrar-solicitudes.md)
- [JS-08 – Consultar solicitudes](JobStories/JS-08-consultar-solicitudes.md)
- [JS-09 – Administración](JobStories/JS-09-administracion.md)

### 4.4. Decisiones arquitectónicas (ADR)

Cada registro distingue la decisión de diseño de su implementación en la entrega integrada.

- [ADR-001 — Arquitectura de microservicios](docs/adr/ADR-001-arquitectura-microservicios.md)
- [ADR-002 — Tecnologías de frontend y backend](docs/adr/ADR-002-tecnologias-frontend-backend.md)
- [ADR-003 — PostgreSQL por servicio](docs/adr/ADR-003-postgresql.md)
- [ADR-004 — Autenticación y autorización](docs/adr/ADR-004-autenticacion-autorizacion.md)

- [PDF consolidado original](docs/adr/ADR_Portal_Clientes_Plasticos_Microservicios.pdf)

### 4.5. Diagramas de secuencia

Representación de las interacciones entre actores, componentes y servicios para los principales flujos del sistema.

- [Diagramas de secuencia – PDF](docs/diagrams/sequence/Diagramas_de_Secuencia_Portal_de_Clientes.pdf)

### 4.6. Event Storming

Documentación del análisis del dominio, identificación de eventos, comandos, consultas, actores, políticas y delimitación de contextos funcionales.

- [Event Storming – PDF](docs/event-storming/Event_storming_del_Portal_de_Clientes.pdf)

### 4.7. Queries & Actions

Documento que reúne las consultas y acciones identificadas para los procesos del portal.

- [Queries & Actions – DOCX](docs/queries-actions/Queries-and-Actions-Portal-de-Clientes-Mapromet.docx)

### 4.8. Modelo entidad-relación

Representación del modelo de datos del proyecto.

- [Modelo entidad-relación – PDF](database/V1_MER.pdf)
- [Modelo entidad-relación – SQL](database/V1_MER.sql)

### 4.9. Análisis de arquitectura

Informe de observaciones y puntos críticos identificados durante el análisis de la arquitectura.

- [Informe de puntos críticos de arquitectura](docs/informe-puntos-criticos-arquitectura.md)

### 4.10. Documentación de APIs

Los microservicios que cuentan con especificaciones OpenAPI incluyen documentación de sus endpoints y contratos.

| Servicio | Especificación | Documentación interactiva |
|---|---|---|
| Customers | [openapi.yaml](services/customers-service/docs/openapi.yaml) | `/docs` |
| Catalog | [openapi.yaml](services/catalog-service/docs/openapi.yaml) | `/docs` |
| Orders | [openapi.yaml](services/orders-service/docs/openapi.yaml) | `/docs` |
| Requests | [openapi.yaml](services/requests-service/docs/openapi.yaml) | `/docs` |

Auth Service no cuenta actualmente con un archivo OpenAPI dentro del repositorio.

## 5. Arquitectura y tecnologías

### 5.1. Arquitectura

El sistema utiliza una arquitectura basada en microservicios. Cada servicio mantiene responsabilidades delimitadas y su propia base de datos.

Componentes principales:

- **API Gateway:** punto de entrada para las operaciones integradas.
- **Auth Service:** gestiona la autenticación y los tokens.
- **Customers Service:** administra los perfiles de clientes.
- **Catalog Service:** proporciona información del catálogo.
- **Orders Service:** consulta pedidos y sus estados.
- **Requests Service:** administra solicitudes.
- **PostgreSQL:** motor de bases de datos.
- **Docker Compose:** orquestación del entorno de ejecución.

### 5.2. Tecnologías utilizadas

| Tecnología | Uso |
|---|---|
| Node.js | Entorno de ejecución backend. |
| TypeScript | Lenguaje de programación. |
| Express | Construcción de APIs HTTP. |
| PostgreSQL 16 | Persistencia de datos. |
| Prisma ORM | Acceso y gestión de modelos de datos. |
| JWT | Autenticación y autorización. |
| Zod | Validación de datos y configuración. |
| Vitest | Pruebas automatizadas. |
| Docker | Contenedorización de servicios. |
| Docker Compose | Orquestación de contenedores. |
| Swagger / OpenAPI | Documentación de APIs. |
| npm Workspaces | Gestión del monorepositorio. |

### 5.3. Puertos de los servicios

| Componente | Puerto |
|---|---:|
| API Gateway | 3000 |
| Auth Service | 3001 |
| Customers Service | 3002 |
| Catalog Service | 3003 |
| Requests Service | 3004 |
| Orders Service | 3005 |
| PostgreSQL | 5433 |

### 5.4. Bases de datos

Cada microservicio tiene una base de datos independiente:

| Microservicio | Base de datos |
|---|---|
| Auth | `auth_db` |
| Customers | `clientes_db` |
| Catalog | `catalogo_db` |
| Orders | `pedidos_db` |
| Requests | `solicitudes_db` |

## 6. Requisitos previos

Para instalar y ejecutar el proyecto se requiere:

- Git.
- Node.js 22 o compatible con el proyecto.
- npm.
- Docker.
- Docker Compose.

Se recomienda verificar las versiones instaladas:

```bash
node --version
npm --version
docker --version
docker compose version
```

## 7. Instalación y configuración

### 7.1. Clonar el repositorio

```bash
git clone https://github.com/Miuted-wakeup/Desarrollo-de-soft-proyecto.git
cd Desarrollo-de-soft-proyecto
```

Si se desea trabajar sobre la rama de integración:

```bash
git checkout integracion-microservicios
```

### 7.2. Configurar variables de entorno

Crear el archivo `.env` a partir de la plantilla:

```bash
cp .env.example .env
```

Editar `.env` y reemplazar los valores de ejemplo por credenciales y secretos propios del entorno.

Las principales variables son:

- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `POSTGRES_DB`
- `POSTGRES_PORT`
- `JWT_SECRET`
- `JWT_ISSUER`
- `JWT_AUDIENCE`
- `AUTH_DATABASE_URL`
- `CUSTOMERS_DATABASE_URL`
- `CATALOG_DATABASE_URL`
- `ORDERS_DATABASE_URL`
- `REQUESTS_DATABASE_URL`

El secreto JWT debe tener al menos 32 caracteres.

Las credenciales utilizadas en las cadenas de conexión deben coincidir con las configuradas para PostgreSQL.

**Importante:** el archivo `.env` contiene información sensible y no debe subirse al repositorio. Se debe utilizar `.env.example` como plantilla.

### 7.3. Instalar dependencias

Desde la raíz del proyecto:

```bash
npm ci
```

### 7.4. Construir los servicios

```bash
npm run build
```

Este comando ejecuta los procesos de construcción de los workspaces que tienen definido el script correspondiente.

## 8. Ejecución con Docker Compose

La forma principal de ejecutar el entorno integrado es mediante Docker Compose.

### 8.1. Validar la configuración

```bash
docker compose config --quiet
```

Si no se presentan errores, la configuración de Compose es válida.

### 8.2. Construir las imágenes

```bash
docker compose build
```

### 8.3. Levantar los contenedores

```bash
docker compose up -d
```

Este proceso inicia PostgreSQL, los cinco microservicios y el API Gateway.

### 8.4. Consultar el estado

```bash
docker compose ps
```

Para revisar los registros:

```bash
docker compose logs -f
```

Para consultar un servicio específico:

```bash
docker compose logs -f auth-service
```

### 8.5. Verificar disponibilidad

Los endpoints de salud permiten comprobar la disponibilidad de los servicios:

| Servicio | Endpoint |
|---|---|
| Auth | `http://localhost:3001/ready` |
| Customers | `http://localhost:3002/health` y `/ready` |
| Catalog | `http://localhost:3003/health` y `/ready` |
| Requests | `http://localhost:3004/health` y `/ready` |
| Orders | `http://localhost:3005/health` y `/ready` |
| Gateway | `http://localhost:3000/health` |

Los endpoints `/ready` verifican la disponibilidad de los recursos necesarios para operar, incluida la conexión a la base de datos cuando corresponde.

## 9. Documentación interactiva de las APIs

Con los contenedores levantados, se puede acceder a Swagger UI:

- Customers: http://localhost:3002/docs
- Catalog: http://localhost:3003/docs
- Orders: http://localhost:3005/docs
- Requests: http://localhost:3004/docs

También se encuentran disponibles las especificaciones OpenAPI JSON/YAML de Customers, Catalog y Requests.

## 10. Pruebas y validaciones

El proyecto cuenta con pruebas automatizadas para verificar el comportamiento de los servicios.

Desde la raíz:

### Ejecutar pruebas

```bash
npm test
```

### Verificar tipos TypeScript

```bash
npm run typecheck
```

### Verificar formato

```bash
npm run format:check
```

### Aplicar formato

```bash
npm run format
```

### Ejecutar lint en los workspaces que lo implementan

```bash
npm run lint --workspaces --if-present
```

Los comandos deben ejecutarse desde la raíz del repositorio.

## 11. Estructura del repositorio

```text
.
├── database/
│   ├── V1_MER.pdf
│   └── V1_MER.sql
│
├── docs/
│   ├── adr/
│   ├── diagrams/
│   ├── event-storming/
│   ├── master/
│   ├── queries-actions/
│   ├── requirements/
│   └── informe-puntos-criticos-arquitectura.md
│
├── frontend/
│
├── gateway/
│   └── src/
│
├── infrastructure/
│   └── postgres/
│
├── JobStories/
│
├── packages/
│   └── platform/
│
├── services/
│   ├── auth-service/
│   ├── catalog-service/
│   ├── customers-service/
│   ├── orders-service/
│   └── requests-service/
│
├── Dockerfile
├── docker-compose.yml
├── package.json
└── README.md
```

## 12. Estado de la implementación

La solución cuenta con los cinco microservicios backend, sus configuraciones de persistencia, autenticación y autorización, imágenes Docker y orquestación mediante Docker Compose.

Se han realizado verificaciones de compilación, pruebas automatizadas, disponibilidad de endpoints y flujos de integración entre servicios.

El frontend y la integración de todas las operaciones de los microservicios en el Gateway permanecen fuera del alcance implementado en esta versión.

---

**Repositorio:** [Desarrollo de software – Portal de Clientes Mapromet](https://github.com/Miuted-wakeup/Desarrollo-de-soft-proyecto)

**Rama de integración:** `integracion-microservicios`
