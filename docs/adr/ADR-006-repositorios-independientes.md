# ADR-006 · Repositorios independientes por servicio

Estado: aplico la organización indicada por Esteban el 10 de diciembre de 2026. Sustituye únicamente la organización en monorepo descrita en el ADR-001 original; conservo la arquitectura de microservicios y la propiedad de datos por dominio.

## Decisión

Mantengo un repositorio por servicio. Extraigo Auth y Gateway a Esteban4-CRo/mapromet-auth-service y Esteban4-CRo/mapromet-api-gateway, con dependencias, lockfile, pruebas, compilación, imagen y CI propios. No dependo de workspaces ni de rutas locales a otros repositorios.

## Consecuencias

Puedo construir y publicar cada servicio de forma independiente. Coordino las interfaces mediante contratos HTTP/JWT. Mantengo utilidades técnicas locales y debo revisar la compatibilidad cuando cambie el contrato. Conservo el historial previo en la rama original y documento el commit de extracción en ORIGEN.md. Los demás microservicios mantienen sus responsables y ubicaciones por confirmar.
