# Requests Service — Mapromet

Microservicio encargado de gestionar las solicitudes realizadas por los clientes del Portal de Clientes Mapromet.

Implementa funcionalidades relacionadas con **RF-06, JS-07 y JS-08**.

## 1. Tecnologías

- Node.js
- Express
- TypeScript
- Prisma ORM
- PostgreSQL
- JWT HS256
- Docker y Docker Compose
- Vitest

## 2. Arquitectura e integración

El servicio se encuentra en:

`services/requests-service`

Utiliza una base de datos propia y valida la identidad del usuario mediante JWT. Las solicitudes se asocian al identificador del usuario autenticado (`sub`), sin depender de consultas directas a la base de datos de Customers.

La autorización se realiza mediante el token enviado en el encabezado:

`Authorization: Bearer <token>`

## 3. Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/requests/` | Registrar una solicitud. |
| GET | `/requests/` | Consultar las solicitudes del usuario autenticado. |
| GET | `/requests/:id` | Consultar el detalle de una solicitud propia. |

El acceso a las solicitudes está restringido al usuario autenticado. No se permite consultar solicitudes pertenecientes a otros usuarios.

## 4. Base de datos

- Motor: PostgreSQL.
- Base de datos: `solicitudes_db`.
- Esquema: `solicitudes`.
- Variable de conexión: `REQUESTS_DATABASE_URL`, configurada en el `.env` raíz.

Los modelos principales contemplan solicitudes y respuestas asociadas.

La definición se encuentra en:

`services/requests-service/prisma/schema.prisma`

## 5. Ejecución con Docker Compose

La ejecución se realiza desde la raíz del repositorio.

Configura el archivo `.env` utilizando `.env.example` como referencia.

Construir la imagen:

```bash
docker compose build requests-service
```

Iniciar los servicios:

```bash
docker compose up -d postgres requests-service
```

Consultar estado:

```bash
docker compose ps
```

Consultar registros:

```bash
docker compose logs -f requests-service
```

**Importante:** la base de datos debe tener aplicadas las migraciones correspondientes antes de utilizar los endpoints. El inicio del contenedor no ejecuta automáticamente el seed ni garantiza que las migraciones estén aplicadas.

## 6. Desarrollo y pruebas

Comandos ejecutados desde la raíz:

| Comando | Función |
|---|---|
| `npm run dev -w @mapromet/requests-service` | Iniciar en desarrollo. |
| `npm run build -w @mapromet/requests-service` | Compilar el servicio. |
| `npm run typecheck -w @mapromet/requests-service` | Verificar tipos TypeScript. |
| `npm test -w @mapromet/requests-service` | Ejecutar pruebas automatizadas. |

## 7. Documentación de API

La especificación OpenAPI se encuentra en:

`services/requests-service/docs/openapi.yaml`

El servicio también expone sus especificaciones en formato JSON y YAML mediante sus rutas de documentación.

## 8. Alcance actual

El servicio permite registrar y consultar solicitudes propias.

Las operaciones administrativas para atender, responder o cerrar solicitudes no deben considerarse implementadas si no están disponibles en los endpoints actuales.

## 9. Estructura

```text
services/
└── requests-service/
    ├── docs/
    │   └── openapi.yaml
    ├── prisma/
    │   ├── migrations/
    │   └── schema.prisma
    ├── src/
    ├── tests/
    ├── package.json
    └── README.md
```
