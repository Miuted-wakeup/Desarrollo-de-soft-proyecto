# requests-service (Solicitudes)

RF-06, JS-07 y JS-08. Puerto 3004, base propia `mapromet_requests`, esquema `solicitudes`.

## Arrancar y probar

    docker compose up -d --build
    npm ci
    JWT_SECRET=change-me-in-production-min-32-chars-secret JWT_ISSUER=mapromet-auth JWT_AUDIENCE=mapromet-portal npm run dev:token

Swagger: http://localhost:3004/docs. Pruebas automáticas: `npx prisma generate && npm test`.

| Método | Ruta | Uso |
|---|---|---|
| POST | /requests | Registrar solicitud |
| GET | /requests?tipo=&estado= | Listar las propias |
| GET | /requests/{id} | Detalle con respuestas |

## Decisiones por confirmar con el equipo

- Se guarda `usuario_id` (del JWT) en vez de `cliente_id`, para no leer la base de Clientes.
- `pedidoId` es opcional y no se valida: aún no existe orders-service.
- Atender, responder y cerrar solicitudes (administrador) queda fuera: sin requerimiento específico.
