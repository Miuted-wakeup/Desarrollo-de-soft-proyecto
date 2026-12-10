# Ejecutar mis servicios desde repositorios independientes

Mantengo las instrucciones vigentes de instalación, pruebas y despliegue en cada repositorio:

- [Auth Service](https://github.com/Esteban4-CRo/mapromet-auth-service): credenciales, sesiones, PostgreSQL y migraciones propias.
- [API Gateway](https://github.com/Esteban4-CRo/mapromet-api-gateway): enrutamiento HTTP y validación de JWT.

Para integrar localmente inicio Auth con su Compose, ejecuto su seed y luego inicio Gateway desde su propio repositorio. Configuro AUTH_URL con la dirección de Auth y el mismo JWT_SECRET, JWT_ISSUER y JWT_AUDIENCE en ambos archivos .env privados. Ejecuto npm run smoke desde Gateway para comprobar login, renovación y logout por HTTP.

No uso el Compose ni los workspaces históricos de esta rama como entrega vigente. Cada repositorio tiene su propia guía README, variables de ejemplo y CI.
