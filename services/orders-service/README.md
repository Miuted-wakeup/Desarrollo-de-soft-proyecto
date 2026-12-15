# Orders Service (Mapromet)

Microservicio de pedidos. Cubre las historias **#29** (historial propio) y **#30** (estado de un pedido propio).

- Puerto: **3005** · Base: `mapromet_orders` · Esquema: `pedidos`
- Stack: Node 20, Express, TypeScript, Prisma, PostgreSQL, JWT HS256, Docker

## Decisiones tomadas (cámbialas si el equipo dice otra cosa)
1. **Identidad:** el JWT trae el claim firmado `cliente_id`, emitido por Auth. Orders nunca lee el cliente desde query/body/headers.
2. **Rutas:** `GET /orders/me` y `GET /orders/me/:orderId/status`.
3. **404 uniforme:** pedido ajeno, inexistente o con id inválido responden igual.
4. **Sin FKs entre servicios:** `cliente_id` y `producto_id` son UUIDs lógicos. Solo hay FKs internas (pedido → detalle/historial).
5. Crear pedidos NO está en este alcance; se usan datos de prueba (seed).

## Arrancar en local
```bash
cp .env.example .env
npm install
docker compose up -d orders-db          # PostgreSQL en el puerto 5435
npx prisma migrate dev --name init      # crea tablas (ver nota de CHECKs abajo)
npm run seed                            # 3 pedidos, 2 clientes
npm run dev                             # http://localhost:3005
```

Probar con un token de prueba (cliente A del seed):
```bash
TOKEN=$(npm run -s token -- 11111111-1111-4111-8111-111111111111)
curl -H "Authorization: Bearer $TOKEN" http://localhost:3005/orders/me
```
Con el token del cliente B (`2222...`) debes ver solo su pedido, y pedir un pedido de A debe dar 404.

## Probar con Swagger
Abre http://localhost:3005/docs, oprime **Authorize**, pega el token (sin la palabra Bearer) y usa **Try it out**.
Token de prueba: `npm run -s token -- 11111111-1111-4111-8111-111111111111`

## Pruebas
```bash
npm test
```

## CHECKs que Prisma no genera
Tras `prisma migrate dev --name init`, abre el `migration.sql` creado y agrega al final:
```sql
ALTER TABLE pedidos.pedidos ADD CONSTRAINT ck_pedidos_total CHECK (total >= 0);
ALTER TABLE pedidos.detalle_pedido ADD CONSTRAINT ck_detalle_cantidad CHECK (cantidad > 0);
ALTER TABLE pedidos.detalle_pedido ADD CONSTRAINT ck_detalle_precio CHECK (precio_unitario >= 0 AND subtotal >= 0);
```
(Si ya aplicaste la migración, crea otra con `npx prisma migrate dev --create-only --name checks` y pega ahí el SQL.)

## Integrar al monorepo
- Copiar esta carpeta a `services/orders-service`.
- Agregar `orders-service` y `orders-db` al `docker-compose.yml` raíz.
- Agregar Orders al `Makefile` raíz y a la matriz de los workflows de GitHub Actions.
- Registrar la ruta `/orders` en el API Gateway.
- Documentación de la API: `docs/openapi.yaml`.
