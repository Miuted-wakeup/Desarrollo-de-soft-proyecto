# Catalog Service — Mapromet

Microservicio responsable de la gestión y consulta del catálogo de productos del Portal de Clientes Mapromet.

Forma parte del contexto delimitado **Catálogo**, definido en la arquitectura de microservicios del proyecto.

## 1. Alcance implementado

- Persistencia de categorías y productos en PostgreSQL mediante Prisma ORM.
- Consulta del catálogo mediante `GET /catalog/products`.
- Búsqueda de productos por texto.
- Filtros por categoría, material y rango de precios.
- Ordenamiento y paginación de resultados.
- Consulta de un producto por identificador.
- Consulta de categorías disponibles.
- Validación de parámetros y manejo de resultados vacíos.
- Autenticación y autorización mediante JWT.

El seed de prueba contempla 4 categorías y 10 productos: 8 activos y 2 inactivos.

## 2. Arquitectura e integración

Ubicación:

`services/catalog-service`

El servicio utiliza PostgreSQL y valida los tokens JWT recibidos mediante:

`Authorization: Bearer <token>`

Las consultas protegidas verifican la identidad y el rol del usuario autenticado.

El servicio se encuentra integrado en el monorepo y puede consumirse directamente por el puerto 3003 o mediante el API Gateway cuando existe una ruta configurada para la operación.

## 3. Endpoints

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/catalog/products` | Consulta productos con búsqueda, filtros, ordenamiento y paginación. |
| GET | `/catalog/products/:id` | Consulta el detalle de un producto. |
| GET | `/catalog/categories` | Consulta las categorías disponibles. |
| GET | `/health` | Verifica la disponibilidad del servicio. |
| GET | `/ready` | Verifica la disponibilidad de sus dependencias. |
| GET | `/openapi.json` | Expone la especificación OpenAPI en JSON. |
| GET | `/openapi.yaml` | Expone la especificación OpenAPI en YAML. |
| GET | `/docs` | Abre la documentación interactiva Swagger UI. |

### Parámetros de consulta

El endpoint `/catalog/products` admite:

- `search`: búsqueda por texto.
- `categoriaId`: identificador de categoría.
- `categoria`: categoría.
- `material`: material del producto.
- `precioMin`: precio mínimo.
- `precioMax`: precio máximo.
- `sortBy`: campo de ordenamiento.
- `sortOrder`: dirección del ordenamiento.
- `page`: número de página.
- `limit`: cantidad de resultados por página.

Los parámetros inválidos o desconocidos son rechazados mediante respuestas de validación.

## 4. Base de datos

- Motor: PostgreSQL.
- Base de datos: `catalogo_db`.
- Esquema: `catalogo`.
- Variable de conexión: `CATALOG_DATABASE_URL`, configurada en el `.env` raíz.

Modelos principales:

- `Categoria`
- `Producto`

La definición se encuentra en:

`services/catalog-service/prisma/schema.prisma`

## 5. Ejecución con Docker Compose

Desde la raíz del repositorio, configura el archivo `.env` utilizando `.env.example` como referencia.

Construir la imagen:

```bash id="k31c5a"
docker compose build catalog-service
```

Iniciar PostgreSQL y Catalog:

```bash id="x9w7f3"
docker compose up -d postgres catalog-service
```

Consultar el estado:

```bash id="s2d6g8"
docker compose ps
```

Consultar registros:

```bash id="u4n5j7"
docker compose logs -f catalog-service
```

**Importante:** las migraciones deben estar aplicadas antes de utilizar los endpoints. El inicio de los contenedores no ejecuta automáticamente las migraciones ni el seed.

## 6. Desarrollo y comandos

Ejecutar desde la raíz del monorepo:

| Comando | Función |
|---|---|
| `npm run dev -w @mapromet/catalog-service` | Inicia el servicio en desarrollo. |
| `npm run build -w @mapromet/catalog-service` | Compila el servicio. |
| `npm run typecheck -w @mapromet/catalog-service` | Verifica los tipos TypeScript. |
| `npm run lint -w @mapromet/catalog-service` | Ejecuta ESLint. |
| `npm run format:check -w @mapromet/catalog-service` | Verifica el formato. |
| `npm test -w @mapromet/catalog-service` | Ejecuta las pruebas automatizadas. |

## 7. Documentación de API

La especificación OpenAPI se encuentra en:

`services/catalog-service/docs/openapi.yaml`

Con el servicio en ejecución:

- Swagger UI: `http://localhost:3003/docs`
- OpenAPI JSON: `http://localhost:3003/openapi.json`
- OpenAPI YAML: `http://localhost:3003/openapi.yaml`

## 8. Calidad y seguridad

El servicio incorpora:

- Validación de parámetros de consulta.
- Autenticación mediante JWT HS256.
- Restricción de acceso según el rol del usuario.
- Límite de tamaño para solicitudes JSON.
- Endpoints de liveness y readiness.
- Migraciones y seed mediante Prisma.
- Pruebas automatizadas y análisis estático con ESLint.

## 9. Estructura

```text id="m8f2v4"
services/
└── catalog-service/
    ├── docs/
    │   └── openapi.yaml
    ├── prisma/
    │   ├── migrations/
    │   ├── schema.prisma
    │   └── seed.ts
    ├── src/
    ├── tests/
    ├── package.json
    └── README.md
```
