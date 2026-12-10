# Informe Técnico de Puntos Críticos — Portal de Clientes (Mapromet)

> Conservo este documento como antecedente. Documento la arquitectura vigente de cinco microservicios y API Gateway, y su estado de implementación, en [arquitectura de microservicios](arquitectura-microservicios.md).


**Propósito:** Alinear con el equipo (Arquitectura, Backend, DevOps/QA y PM) los vacíos y errores técnicos detectados en la documentación actual antes de consolidar la implementación del Sprint 1.  
**Fuentes auditadas:** Documento Maestro, `ADR-001` a `ADR-004`, `Queries & Actions`, `Diagramas de Secuencia`, `JTBD` y `V1_MER.sql`.  
**Historia de referencia (Sprint 1):** `T3T1-61` — *Consultar el perfil propio en Customers Service* (`T3T1-100`, `T3T1-101`, `T3T1-102`).

---

## 1. Resumen Ejecutivo

La base arquitectónica definida en los ADRs es coherente (monorepo, 5 microservicios en `Node.js + Express + TypeScript`, `PostgreSQL`, `JWT + RBAC` en API Gateway y `Docker`). Sin embargo, existen **tres bloques de riesgo técnico** que pueden provocar incompatibilidades entre microservicios, fallos de despliegue o incumplimiento de `RNF-07` (aislamiento de datos entre clientes) si no se acuerdan ahora:

1. **Errores estructurales en `V1_MER.sql`** (una clave foránea invertida y 6 claves foráneas físicas entre microservicios que contradicen `ADR-001` y `ADR-003`).
2. **Vacío en el contrato de identidad (`usuario_id` vs `cliente_id`) y propagación desde el API Gateway** (`ADR-004`).
3. **Estándares técnicos sin cerrar** (ORM, aislamiento real en PostgreSQL/Docker, estructura de carpetas del monorepo y formato estándar de DTOs/errores).

---

## 2. Hallazgos Críticos en `V1_MER.sql`

### 2.1 Clave foránea invertida entre `auth.usuarios` y `clientes.clientes` (Crítico)

En la línea 238 de `V1_MER.sql` la relación está definida en sentido inverso:

```sql
ALTER TABLE "auth"."usuarios"
  ADD FOREIGN KEY ("id") REFERENCES "clientes"."clientes" ("usuario_id")
  DEFERRABLE INITIALLY IMMEDIATE;
```

- **Por qué es un problema:** obliga a que exista primero un registro en `clientes.clientes` para poder insertar un usuario en `auth.usuarios`. Esto rompe el flujo normal de creación de cuentas e **impide registrar usuarios con rol `administrador`** (que no tienen perfil de cliente).
- **Impacto directo en Sprint 1:** afecta a `T3T1-100` (*Relacionar identidad autenticada con cliente*).
- **Acción recomendada:** eliminar esta restricción física y conservar `clientes.clientes.usuario_id UUID UNIQUE NOT NULL` como referencia lógica hacia `auth.usuarios.id`.

### 2.2 Violación de propiedad de datos por microservicio (`ADR-001` y `ADR-003`)

Las líneas **238 a 248** de `V1_MER.sql` crean **6 claves foráneas físicas entre esquemas de distintos microservicios**:

| Línea | Tabla origen | Referencia física actual | Contextos acoplados |
| :--- | :--- | :--- | :--- |
| 238 | `auth.usuarios` | `clientes.clientes(usuario_id)` | Auth ↔ Clientes |
| 240 | `pedidos.pedidos` | `clientes.clientes(id)` | Pedidos → Clientes |
| 242 | `pedidos.detalle_pedido` | `catalogo.productos(id)` | Pedidos → Catálogo |
| 244 | `solicitudes.solicitudes` | `clientes.clientes(id)` | Solicitudes → Clientes |
| 246 | `solicitudes.solicitudes` | `pedidos.pedidos(id)` | Solicitudes → Pedidos |
| 248 | `solicitudes.respuestas_solicitud` | `auth.usuarios(id)` | Solicitudes → Auth |

- **Por qué es un problema:** contradice los comentarios del propio archivo (*"Referencia lógica a..."*) y rompe el despliegue y evolución independiente definido en `ADR-001` y `ADR-003`. Si cada servicio usa su propia base de datos en PostgreSQL, ese SQL ni siquiera es ejecutable.
- **Acción recomendada:** mantener únicamente las 6 FKs **intra-servicio** (líneas 226–236) y eliminar las 6 FKs **inter-servicio** (líneas 238–248), validando las referencias externas por UUID a través de APIs cuando corresponda.

### 2.3 Integridad de datos y políticas de seguridad incompletas

- **Faltan `CHECK` constraints:** no hay validaciones de dominio en BD para `cantidad > 0`, `precio_unitario >= 0`, `subtotal >= 0`, `total >= 0`, `precio_referencia >= 0` e `intentos_fallidos >= 0`.
- **Dirección principal duplicable:** en `clientes.direcciones` no existe restricción que impida marcar múltiples filas con `es_principal = true` para un mismo cliente. Recomendación:
  ```sql
  CREATE UNIQUE INDEX uq_direcciones_principal_por_cliente
    ON clientes.direcciones (cliente_id)
    WHERE es_principal = true;
  ```
- **RLS (Row-Level Security) sin implementar:** `ADR-003` y los comentarios de `pedidos.pedidos` citan RLS para reforzar `RNF-07`, pero el script no define ninguna política `CREATE POLICY` ni `ENABLE ROW LEVEL SECURITY`. Conviene acordar si RLS entra en alcance técnico real o si `RNF-07` se garantiza mediante filtrado obligatorio en capa de aplicación + pruebas automatizadas (o ambos).
- **Timestamps:** las columnas usan `timestamp` sin zona horaria y sin trigger de actualización para `actualizado_en`. Se recomienda `timestamptz` y delegar la actualización al ORM o trigger estándar.

---

## 3. Contrato de Identidad y Seguridad (`ADR-004` + `RNF-07`)

### 3.1 Mapeo `usuario_id` ↔ `cliente_id`

`ADR-004` indica que el JWT emitido por `Auth Service` contiene el identificador del usuario (`usuario_id`) y su rol (`cliente` / `administrador`). Sin embargo:

- `Customers Service` busca al cliente por `usuario_id` (`clientes.clientes.usuario_id`).
- `Orders Service` y `Requests Service` filtran sus tablas por `cliente_id` (`clientes.clientes.id`).

```mermaid
flowchart LR
    C["Cliente"] -->|"Bearer JWT (sub: usuario_id, role)"| GW["API Gateway (valida JWT + RBAC)"]
    GW -->|"Headers o JWT verificado"| CS["Customers Service"]
    CS -->|"SELECT por usuario_id"| DB["PostgreSQL (clientes)"]
    DB -->|"Perfil del cliente sin hashes/tokens"| CS
```

**Decisión requerida con Arquitectura / Auth:**

- Confirmar el payload exacto del JWT (ejemplo recomendado: `{ sub: "<usuario_id>", role: "cliente" | "administrador", iat, exp }`).
- Confirmar cómo obtendrán `cliente_id` los demás servicios (`Orders` y `Requests`): si `Auth` lo incluirá como claim en el JWT, si se consultará a `Customers Service` mediante endpoint interno, o si `clientes.id` coincidirá con `usuario_id`.

### 3.2 Propagación de identidad desde el API Gateway y defensa en profundidad

- **Headers internos:** definir los nombres exactos de cabecera que el API Gateway reenviará a cada microservicio (por ejemplo, `X-User-Id` y `X-User-Role`) **o** si el Gateway reenvía el `Authorization: Bearer <token>` para que cada microservicio también verifique la firma del JWT.
- **Riesgo de suplantación:** si un microservicio confía ciegamente en `X-User-Id` sin validar el JWT (o sin aislar su red en Docker), cualquiera con acceso al puerto del servicio podría falsificar la cabecera y violar `RNF-07`.
- **Recomendación:** en `Customers Service`, usar un middleware de autenticación/identidad desacoplado que soporte validación de JWT compartido (`JWT_SECRET`) y/o verificación de headers confiables del Gateway, según lo que cierre el Backend Lead.

---

## 4. Estándares Transversales Pendientes para el Monorepo

Antes de que cada integrante genere carpetas y dependencias distintas en `main`, conviene acordar 4 puntos concretos:

1. **Estructura del monorepo:** actualmente el repositorio solo contiene `README.md`. Definir la ruta estándar de cada servicio (ej. `services/customers-service`, `services/auth-service`, `gateway/`, `packages/shared/`).
2. **PostgreSQL en Docker Compose (`ADR-003`):** cerrar si en desarrollo local se levantarán **5 bases de datos independientes** dentro de un contenedor PostgreSQL (una por servicio, con credenciales propias) o **5 contenedores separados**. *(5 bases lógicas independientes en una instancia PostgreSQL suele ser el mejor equilibrio entre aislamiento real y consumo de RAM en desarrollo).*
3. **ORM y migraciones:** `ADR-003` establece uso de ORM sin indicar cuál. Definir uno solo para todo el equipo (p. ej. **Prisma** o **Drizzle**) para unificar migraciones, tipado TypeScript y revisión de código.
4. **Contrato REST de `GetCustomerProfile` (`T3T1-61`):**
   - **Endpoint propuesto (según `ADR-002`, p. 6):** `GET /customers/me` (sin pasar `cliente_id` en la URL ni en el body, garantizando `RNF-07`).
   - **Alcance de respuesta en Sprint 1:** definir si el JSON incluye solo los campos de `clientes.clientes` o también el arreglo `direcciones` de `clientes.direcciones` (`Queries & Actions` deja direcciones como *"si se incluye en el alcance"*).
   - **Formato estándar de errores y códigos HTTP:** acordar sobre común (ej. `{ error: { code, message } }`) y códigos esperados (`200 OK`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`).

---

## 5. Matriz de Acuerdos para la Reunión

| # | Tema por definir | Responsable principal | Decisión necesaria | Impacto en `T3T1-61` |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Corrección de `V1_MER.sql` (líneas 238–248) | Backend Lead + Equipo Backend | Eliminar FK invertida y las 6 FKs inter-servicio; agregar `CHECK` e índice de `es_principal`. | **Alto** (esquema de `Customers Service`) |
| 2 | Contrato JWT y headers del Gateway | Backend Lead (`Juan Esteban`) | Claims del JWT (`sub`, `role`) y mecanismo de validación en cada microservicio. | **Alto** (`T3T1-100` y `T3T1-102`) |
| 3 | Alcance de `GetCustomerProfile` | PM (`Simon`) + Backend Lead | Confirmar ruta `GET /customers/me`, si incluye `direcciones` y formato estándar de error. | **Alto** (`T3T1-101`) |
| 4 | Estrategia PostgreSQL en Docker | DevOps/QA (`Jhon Deibyd`) | 5 bases independientes vs 5 esquemas + variables de entorno estándar (`DATABASE_URL`). | **Medio** (persistencia e integración) |
| 5 | ORM y estructura del monorepo | Backend Lead + Backend Devs | Elegir ORM único y convención de carpetas/puertos/scripts. | **Medio** (mantenibilidad e integración) |

---

## 6. Plan para Avanzar en `T3T1-61` sin Quedar Bloqueado

Mientras el equipo aprueba estos acuerdos, `Customers Service` puede implementarse limpiamente aplicando separación por capas (`domain / application / infrastructure`) para que cualquier ajuste de contrato sea un cambio mínimo de configuración:

- **`T3T1-100` (Identidad ↔ Cliente):** resolver siempre el cliente a partir del `usuario_id` del contexto autenticado (`clientes.usuario_id`), nunca desde parámetros del cliente HTTP.
- **`T3T1-101` (`GetCustomerProfile` + persistencia):** exponer `GET /customers/me` con DTO explícito de salida (garantizando que jamás se filtren campos sensibles) + especificación **OpenAPI / Swagger UI** para visualizar y probar las respuestas de forma limpia sin construir frontend adicional.
- **`T3T1-102` (Aislamiento `RNF-07`):** cubrir con pruebas automatizadas (unitarias + integración) que: (a) un cliente solo obtiene su propio perfil, (b) peticiones sin token o con token inválido devuelven `401`, (c) un usuario sin perfil asociado devuelve `404` sin filtrar datos ajenos, y (d) cualquier intento de inyectar otro `cliente_id` por query/header es ignorado o rechazado.
