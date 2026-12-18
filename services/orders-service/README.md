# Orders Service — Mapromet

Microservicio encargado de consultar los pedidos asociados al cliente autenticado y su estado. Forma parte del monorepo del **Portal de Clientes Mapromet**.

Implementa las funcionalidades relacionadas con:

- **Historia #29:** consulta del historial de pedidos propios.
- **Historia #30:** consulta del estado de un pedido propio.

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

Orders es un microservicio independiente ubicado en:

`services/orders-service`

Se comunica con PostgreSQL y con `Customers Service` para resolver el perfil del cliente autenticado.

### Autenticación y autorización

1. El cliente envía un token JWT mediante `Authorization: Bearer`.
2. Orders valida la firma y los claims del token.
3. Obtiene el identificador del usuario autenticado (`sub`).
4. Consulta `Customers Service` mediante `GET /customers/me`, enviando el mismo token.
5. Obtiene el perfil del cliente y verifica que corresponda al usuario autenticado.
6. Consulta únicamente los pedidos asociados a ese perfil.

El servicio no confía en identificadores de cliente enviados por el usuario mediante parámetros, cuerpo o encabezados.

### Rutas disponibles

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/orders/me` | Consulta los pedidos del cliente autenticado. |
| GET | `/orders/me/:orderId/status` | Consulta el estado de uno de sus pedidos. |

Un pedido inexistente, ajeno al cliente o con identificador inválido responde con un resultado 404 uniforme, evitando revelar información de otros usuarios.

### Puerto

- Puerto del servicio: `3005`.
- Puerto publicado localmente: `3005`.
- URL local: `http://localhost:3005`.

En un entorno de despliegue se recomienda exponer públicamente el API Gateway y mantener los puertos de los microservicios internos.

## 3. Base de datos

- Motor: PostgreSQL.
- Base de datos: `pedidos_db`.
- Esquema: `pedidos`.
- Variable de conexión: `ORDERS_DATABASE_URL` en el archivo `.env` raíz.

### Modelos principales

| Modelo | Responsabilidad |
|---|---|
| `Pedido` | Información general del pedido, cliente, fechas, estado y total. |
| `DetallePedido` | Productos, cantidades, precios y subtotales de cada pedido. |
| `HistorialEstadoPedido` | Registro de cambios de estado del pedido. |

Las referencias a clientes (`cliente_id`) y productos (`producto_id`) son identificadores UUID lógicos, sin claves foráneas físicas entre microservicios. Las relaciones entre pedidos, detalles e historial sí están definidas dentro del esquema de Orders.

La definición de datos se encuentra en:

`services/orders-service/prisma/schema.prisma`

## 4. Ejecución con Docker Compose

La ejecución recomendada se realiza desde la raíz del repositorio.

Configura previamente el archivo `.env` a partir de `.env.example`, utilizando credenciales y secretos propios.

Para construir la imagen:

```bash
docker compose build orders-service
```

Para iniciar los servicios necesarios:

```bash
docker compose up -d postgres customers-service orders-service
```

Para consultar el estado:

```bash
docker compose ps
```

Para consultar los registros:

```bash
docker compose logs -f orders-service
```

**Importante:** PostgreSQL debe tener aplicada la migración de Orders antes de utilizar sus endpoints. El inicio del contenedor no equivale a ejecutar automáticamente las migraciones ni el seed.

## 5. Desarrollo y comandos

Ejecutar desde la raíz del repositorio:

| Comando | Función |
|---|---|
| `npm run dev -w orders-service` | Inicia el servicio en desarrollo. |
| `npm run build -w orders-service` | Compila el servicio. |
| `npm run start -w orders-service` | Ejecuta la versión compilada. |
| `npm run typecheck -w orders-service` | Verifica los tipos de TypeScript. |
| `npm test -w orders-service` | Ejecuta las pruebas automatizadas. |
| `npm run prisma:generate -w orders-service` | Genera el cliente Prisma. |
| `npm run prisma:migrate -w orders-service` | Ejecuta migraciones en desarrollo. |
| `npm run prisma:deploy -w orders-service` | Aplica migraciones pendientes en despliegue. |
| `npm run seed -w orders-service` | Ejecuta la carga de datos de prueba. |

## 6. Documentación de API

La documentación interactiva de Swagger está disponible en:

`http://localhost:3005/docs`

La especificación OpenAPI se encuentra en:

`services/orders-service/docs/openapi.yaml`

## 7. Pruebas

Ejecutar las pruebas automatizadas:

```bash
npm test -w orders-service
```

Las pruebas del servicio verifican los comportamientos implementados y sus reglas de acceso.

También se han realizado verificaciones de integración que incluyen:

- Consulta de pedidos del cliente autenticado.
- Separación de resultados entre clientes.
- Consulta del estado de un pedido propio.
- Respuesta 404 al intentar consultar pedidos ajenos.
- Rechazo de solicitudes sin autenticación válida.

## 8. Alcance actual

El servicio implementa consultas de pedidos y estados. La creación y modificación de pedidos no forman parte de las operaciones expuestas actualmente por este microservicio.

Los datos de prueba se gestionan mediante el seed de Prisma.

## 9. Ubicación en el repositorio

```text
services/
└── orders-service/
    ├── docs/
    │   └── openapi.yaml
    ├── prisma/
    │   ├── migrations/
    │   ├── schema.prisma
    │   └── seed.ts
    ├── scripts/
    ├── src/
    ├── tests/
    ├── package.json
    └── README.md
```
