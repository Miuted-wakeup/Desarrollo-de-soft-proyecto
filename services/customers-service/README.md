# Customers Service — Mapromet

Microservicio responsable de la gestión y consulta del perfil de los clientes del Portal de Clientes Mapromet.

Forma parte del contexto delimitado **Clientes**, definido en la arquitectura de microservicios del proyecto.

## 1. Alcance implementado

- Resolución de identidad del usuario autenticado mediante el claim `sub` del JWT.
- Consulta del perfil propio mediante `GET /customers/me`.
- Actualización parcial del perfil propio mediante `PATCH /customers/me`.
- Aislamiento de información entre clientes.
- Proyección de DTO para evitar exponer información sensible.
- Persistencia en PostgreSQL mediante Prisma ORM.
- Verificación de disponibilidad y estado del servicio.
- Documentación de API mediante OpenAPI y Swagger UI.

La actualización del perfil está restringida a los campos permitidos: `nombreContacto`, `telefono` y `correoContacto`.

## 2. Arquitectura e integración

Ubicación:

`services/customers-service`

El servicio valida los tokens JWT recibidos mediante el encabezado:

`Authorization: Bearer <token>`

El identificador del usuario autenticado (`sub`) se relaciona con el registro correspondiente en la tabla de clientes.

Orders Service también utiliza Customers para resolver el perfil del usuario autenticado antes de consultar sus pedidos.

## 3. Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/customers/me` | Consulta el perfil del cliente autenticado. |
| PATCH | `/customers/me` | Actualiza parcialmente el perfil propio. |
| GET | `/health` | Verifica la disponibilidad del servicio. |
| GET | `/ready` | Verifica la disponibilidad de las dependencias necesarias. |
| GET | `/openapi.json` | Expone la especificación OpenAPI en JSON. |
| GET | `/openapi.yaml` | Expone la especificación OpenAPI en YAML. |
| GET | `/docs` | Abre la documentación interactiva Swagger UI. |

## 4. Base de datos

- Motor: PostgreSQL.
- Esquema: `clientes`.
- Base de datos: `clientes_db`.
- Variable de conexión: `CUSTOMERS_DATABASE_URL`, configurada en el `.env` raíz.

La persistencia se gestiona mediante Prisma ORM.

## 5. Ejecución con Docker Compose

Desde la raíz del repositorio, configura el archivo `.env` utilizando `.env.example` como referencia.

Construir la imagen:

```bash
docker compose build customers-service
```

Iniciar PostgreSQL y Customers:

```bash
docker compose up -d postgres customers-service
```

Consultar el estado:

```bash
docker compose ps
```

Consultar los registros:

```bash
docker compose logs -f customers-service
```

**Importante:** las migraciones deben estar aplicadas antes de utilizar los endpoints. El inicio de los contenedores no ejecuta automáticamente las migraciones ni el seed.

## 6. Desarrollo y comandos

Ejecutar desde la raíz del monorepo:

| Comando | Función |
|---|---|
| `npm run dev -w @mapromet/customers-service` | Inicia el servicio en desarrollo. |
| `npm run build -w @mapromet/customers-service` | Compila el servicio. |
| `npm run typecheck -w @mapromet/customers-service` | Verifica los tipos TypeScript. |
| `npm run lint -w @mapromet/customers-service` | Ejecuta ESLint. |
| `npm run format:check -w @mapromet/customers-service` | Verifica el formato. |
| `npm test -w @mapromet/customers-service` | Ejecuta las pruebas automatizadas. |

## 7. Documentación de API

La especificación OpenAPI se encuentra en:

`services/customers-service/docs/openapi.yaml`

Con el servicio en ejecución:

- Swagger UI: `http://localhost:3002/docs`
- OpenAPI JSON: `http://localhost:3002/openapi.json`
- OpenAPI YAML: `http://localhost:3002/openapi.yaml`

## 8. Calidad y seguridad

El servicio incorpora:

- Validación de identidad mediante JWT.
- Restricción de acceso al perfil propio.
- Validación de los campos permitidos para actualización.
- Respuestas de error con estructura uniforme.
- Límite de tamaño para solicitudes JSON.
- Endpoints de liveness y readiness.

## 9. Estructura

```text
services/
└── customers-service/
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
