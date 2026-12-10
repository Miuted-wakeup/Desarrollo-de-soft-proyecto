# Contrato de autenticación e integración de Mapromet

Responsable: Juan Esteban Campiño (Esteban4-CRo). T3T1-58, 59, 60, 62 y 111. Base: ADR-001/002/004, ACT-AUTH-01/02/03 y QRY-CLI-01. Este contrato concreta los detalles pendientes; no afirma que el equipo ya haya aprobado las decisiones adicionales.

## Identidad

JWT HS256 firmado con JWT_SECRET de al menos 32 caracteres, sin valor predeterminado. Claims: sub = UUID de auth.usuarios.id; role = cliente o administrador; iss = mapromet-auth; aud = mapromet-portal; iat y exp. Vigencia de acceso predeterminada 900 segundos, configurable entre 60 y 900.

El Gateway valida algoritmo, firma, emisor, audiencia, expiración y forma de identidad. Reenvía únicamente el Bearer original. Elimina cabeceras externas de identidad y secretos internos. Customers debe usar AUTH_MODE=jwt y el mismo secreto. Su implementación en gustavo acepta sub/role y comprueba firma HS256. El servicio dueño valida propiedad y permisos; no basta pasar por Gateway.

sub NO es cliente_id. Customers resuelve clientes.usuario_id = sub; Orders/Requests deben obtener la relación mediante API de Customers. Auth no consulta tablas de clientes ni emite un cliente_id supuesto. Esa integración pertenece a los servicios respectivos.

## Endpoints

| Método y ruta | Entrada | Salida | Acceso |
| --- | --- | --- | --- |
| POST /auth/login | email, password | 200: accessToken, refreshToken, tokenType, expiresIn, user {id, role} | Público, limitado |
| POST /auth/refresh | refreshToken | 200: mismos campos, ambos tokens nuevos | Posesión de refresh válido |
| POST /auth/logout | refreshToken | 204 sin cuerpo; idempotente | Posesión de refresh |
| GET /customers/me | Bearer; sin ID de cliente | Respuesta del servicio de Gustavo | cliente |
| GET /catalog/products | Bearer; query reenviada | Respuesta de Catalog | cliente |
| GET /health | Ninguna | 200: {status: ok, service: nombre} | Diagnóstico |
| GET /ready (solo Auth) | Ninguna | 200 si PostgreSQL responde; 503 si no | Interno |

Login normaliza email a minúsculas y recorta espacios. Password se preserva, acepta 1 a 72 bytes UTF-8 (límite bcrypt); las cuentas nuevas de desarrollo exigen al menos 12 caracteres. Cuerpos estrictos: campos desconocidos producen 400. Refresh: cadena base64url de 43 caracteres, 32 bytes aleatorios. Los campos de usuario y tokens no incluyen hashes ni correo.

## Sesiones y fallos

Los refresh duran siete días y solo se guarda SHA-256, no el token. Cada renovación consume atómicamente el anterior y crea el siguiente: dos renovaciones concurrentes producen una sola sesión válida. Logout revoca el refresh recibido. Un access token ya emitido conserva validez hasta exp: máximo quince minutos. Bloquear una cuenta evita nuevos login/refresh, pero no invalida de inmediato access tokens existentes. Esto cumple el límite explícito de T3T1-60; una revocación inmediata necesitaría otro diseño.

Cinco contraseñas incorrectas bloquean temporalmente quince minutos; el contador se actualiza en PostgreSQL de forma atómica. Las cuentas inactivas/bloqueadas no autentican. Email inexistente, password incorrecto y cuenta no habilitada devuelven el mismo 401. bcrypt usa coste 12 en seeds y hash de compensación para usuario inexistente.

Auth limita 60 peticiones por IP cada quince minutos; Gateway 120 por minuto. Son límites de una instancia para este despliegue académico. Auth verá la IP de Gateway en Compose, por lo que el límite también actúa como protección agregada. Para escalado, acordar almacén distribuido y proxy confiable; no habilitar trust proxy indiscriminadamente.

## Errores

Sobre: {error: {code, message}}. 400 VALIDATION_ERROR/INVALID_BODY; 401 INVALID_CREDENTIALS/INVALID_REFRESH_TOKEN/UNAUTHORIZED; 403 FORBIDDEN; 404 NOT_FOUND; 413 INVALID_BODY; 429 RATE_LIMITED; 502 UPSTREAM_UNAVAILABLE/UPSTREAM_ERROR; 504 UPSTREAM_TIMEOUT; 503 NOT_READY; 500 INTERNAL_ERROR. No se devuelven stacks o datos de conexión. Gateway conserva errores de los servicios y Retry-After; no sigue redirecciones. Máximo 16 KiB de cuerpo y 1 MiB de respuesta.

No se habilita CORS hasta conocer el origen real del frontend. Los tokens se entregan en JSON conforme al ADR; el frontend debe mantenerlos fuera de logs y evitar persistencia accesible a scripts. HTTPS se configura al desplegar, fuera del Compose local.

## Dependencias de integración

Customers: GET /customers/me, UUIDs de seed compatibles con gustavo. El alcance de direcciones se conserva tal como lo devuelva Gustavo. Catalog: GET /catalog/products es la ruta de integración propuesta; filtros, paginación y publicación siguen siendo responsabilidad de Catalog. La prueba del Gateway demuestra reenvío, lista vacía y errores; no demuestra que Catalog ya consulte PostgreSQL. T3T1-30 y los acuerdos colectivos no se consideran cerrados automáticamente.
