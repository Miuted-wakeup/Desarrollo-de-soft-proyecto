# Mi arquitectura de microservicios en repositorios separados

Organizo cinco microservicios de dominio —Auth, Customers, Catalog, Orders y Requests— y un API Gateway. Cada componente tiene un repositorio independiente; los servicios se comunican mediante HTTP y conservan la propiedad exclusiva de sus datos.

Publico mis componentes en:

- [Auth Service](https://github.com/Esteban4-CRo/mapromet-auth-service): credenciales, sesiones, PostgreSQL y migraciones propias.
- [API Gateway](https://github.com/Esteban4-CRo/mapromet-api-gateway): enrutamiento HTTP y validación de JWT.

Auth y Gateway no necesitan un checkout vecino, workspaces ni un paquete local compartido. Cada uno instala dependencias, compila, ejecuta pruebas y construye su propia imagen desde su repositorio. Mantengo las utilidades técnicas necesarias dentro de cada servicio; coordino compatibilidad por contrato HTTP/JWT.

Customers, Catalog, Orders y Requests mantienen sus responsables. Sus repositorios se enlazarán cuando el equipo confirme las ubicaciones. El código anterior de esta rama queda como antecedente de la extracción y no representa la organización vigente.
