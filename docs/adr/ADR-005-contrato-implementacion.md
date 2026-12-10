# ADR-005 Contrato de implementación de Auth y Gateway

Estado: implementado en la rama de Esteban, pendiente de revisión del equipo. No modifica la condición aceptada de ADR-001 a ADR-004.

Contexto: el informe de puntos críticos requiere concretar ORM, identidad, rutas, errores y propiedad de datos. Customers ya usa Prisma 6 y admite JWT HS256 con sub/role en la rama gustavo.

Decisión: Prisma 6 con cliente generado propio de Auth; base PostgreSQL independiente con esquema auth; JWT de acceso de hasta quince minutos y refresh aleatorio de siete días con hash SHA-256 y rotación transaccional. Gateway reenvía el JWT original y descarta cabeceras externas de identidad. Clientes resuelve usuario_id a cliente_id. Login, refresh y logout siguen ACT-AUTH-01/02/03. El contrato detallado está en ../contracts/auth-gateway.md.

Alternativas: Drizzle introduciría un segundo ORM; headers internos con secreto exigen gestionar otra credencial y una frontera adicional; incluir cliente_id en Auth acoplaría su emisión al estado de Customers. Se elige lo compatible con el trabajo existente. OAuth/OIDC sigue como evolución ya descrita en ADR-004.

Consecuencias: los servicios pueden verificar firma y propiedad independientemente; los refresh son revocables y no se almacenan en claro. Access tokens ya emitidos permanecen válidos hasta exp. El secreto HS256 debe compartirse solo con servicios confiables. Rate limiting por proceso requiere revisión antes de varias réplicas. Las pruebas de concurrencia requieren PostgreSQL real. La integración de los otros servicios y los acuerdos del equipo siguen sus responsables.
