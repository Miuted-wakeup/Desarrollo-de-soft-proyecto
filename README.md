# Mapromet · Documentación y referencia de mi entrega

Corrijo la organización de mi entrega para trabajar con repositorios separados por servicio. Publico mi código vigente aquí:

- [Auth Service](https://github.com/Esteban4-CRo/mapromet-auth-service): credenciales, sesiones, PostgreSQL y migraciones propias.
- [API Gateway](https://github.com/Esteban4-CRo/mapromet-api-gateway): enrutamiento HTTP y validación de JWT.

Mantengo esta rama como referencia histórica de la extracción; no es el destino de integración del código de los servicios. Cada repositorio tiene su package.json, lockfile, pruebas, Dockerfile y CI independientes. Documento el origen de la extracción en ORIGEN.md de cada repositorio.

Customers y Catalog siguen a cargo de Gustavo; Orders y Requests, de Shannel. No creo repositorios en su nombre. Conservo los ADRs originales como antecedentes y registro la corrección de organización en [ADR-006](docs/adr/ADR-006-repositorios-independientes.md).

- [Mis asignaciones y evidencia](docs/entrega-esteban.md)
- [Contratos REST](docs/contracts/auth-gateway.md)
- [ADRs y documentos de Drive](docs/adr/README.md)
- [GitHub Projects](https://github.com/users/Esteban4-CRo/projects/3)
