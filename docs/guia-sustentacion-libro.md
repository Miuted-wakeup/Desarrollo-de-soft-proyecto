# Guía de Sustentación — *Microservices: Up and Running* (Capítulos 1–10)

Guía práctica de preguntas y respuestas para sustentar los microservicios **`customers-service`** y **`catalog-service`** (y la arquitectura general de Mapromet) frente a preguntas específicas tomadas del libro *Microservices: Up and Running* (Ronnie Mitra & Irakli Nadareishvili, O'Reilly).

---

## 1. ¿Cómo manejan los datos embebidos (*Embedded Data* / Database-per-Service, Cap. 5)?

- **Pregunta típica del profe:** *"Si un cliente pertenece a un usuario del servicio Auth y un pedido refiere a un cliente o producto, ¿cómo manejan los datos embebidos y los límites de base de datos?"*
- **Respuesta directa:**
  - En el libro (Cap. 5, *Dealing with the Data*), **cada microservicio es dueño exclusivo de su espacio de datos**: ninguna otra aplicación o microservicio puede consultar o modificar directamente sus tablas. Es válido compartir un mismo motor PostgreSQL físico siempre que los **esquemas/bases lógicas estén completamente aislados** (p. 78).
  - En nuestros servicios:
    - `customers-service` posee su propia base/esquema **`clientes`** (`services/customers-service/prisma/schema.prisma`, tabla `clientes` y `direcciones_cliente`), levantada en su propio contenedor PostgreSQL (`customers-db`, puerto host `5433`).
    - `catalog-service` posee su propia base/esquema **`catalogo`** (`services/catalog-service/prisma/schema.prisma`, tablas `categorias` y `productos`), levantada en su propio contenedor PostgreSQL (`catalog-db`, puerto host `5434`).
  - **Sin llaves foráneas (*Foreign Keys*) entre microservicios:** En `clientes.clientes`, `usuario_id` se almacena como **UUID lógico** (`usuarioId String @unique @map("usuario_id") @db.Uuid`), **sin `FOREIGN KEY`** hacia `auth.usuarios`. La relación entre `clientes` y `direcciones_cliente` sí tiene FK porque ambas entidades pertenecen al **mismo Bounded Context** (`Clientes`). Lo mismo ocurre entre `productos` y `categorias` dentro de `catalogo`.
  - **Deuda técnica conocida en el diseño inicial:** El script inicial del equipo (`database/V1_MER.sql`, líneas 238–248) todavía conserva 6 `FOREIGN KEY` físicos cruzados entre esquemas (incluido uno invertido en la línea 238), lo cual ya quedó documentado en `docs/informe-puntos-criticos-arquitectura.md`, pero en la implementación real de Prisma/migraciones **ya fueron eliminados**.
  - **Consistencia entre servicios y pragmatismo:**
    - Para escrituras que involucren múltiples servicios en el futuro (por ejemplo, crear usuario en `Auth` + perfil en `Clientes`), no asumimos transacciones ACID distribuidas: corresponde usar una **Saga** o eventos asíncronos con compensación.
    - El libro (Cap. 5, p. 93) advierte expresamente **no sobre-ingenierizar** con Event Sourcing o CQRS si un modelo relacional estándar resuelve el problema; por eso usamos PostgreSQL + Prisma relacional y separación CQS a nivel de casos de uso.

---

## 2. ¿Cómo aplicaron el proceso SEED(S) y CQS (Cap. 3)?

- **Pregunta típica del profe:** *"¿De dónde salieron sus endpoints y cómo separaron Queries de Actions?"*
- **Respuesta directa:** Seguimos las etapas de **SEED(S)** del Cap. 3:
  1. **Actores y Jobs To Be Done (JTBD):** Documentados en `docs/requirements/JTBD-Portal-de-Clientes-Mapromet.docx` y desglosados en `JobStories/JS-01` a `JS-09` (ej. `JS-02`, `JS-03`, `JS-04`).
  2. **Diagramas de secuencia:** Documentados en `docs/diagrams/sequence/Diagramas_de_Secuencia_Portal_de_Clientes.pdf` *(pendiente de equipo: migrar a `.puml` actualizados mostrando Gateway + microservicios en lugar de `Backend / API`)*.
  3. **Queries y Actions (principio CQS — Command-Query Separation):** Documentados en `docs/queries-actions/Queries-and-Actions-Portal-de-Clientes-Mapromet.docx` y reflejados 1:1 en casos de uso separados en la capa `src/application/use-cases/`:
     - **Queries (solo lectura, sin efectos secundarios):**
       - `QRY-CLI-01`: `GetCustomerProfileUseCase` → `GET /customers/me`
       - `QRY-CAT-01`: `GetProductCatalogUseCase`, `GetProductByIdUseCase`, `ListCategoriesUseCase` → `GET /catalog/products`, `GET /catalog/products/:id`, `GET /catalog/categories`
     - **Actions (mutación de estado):**
       - `ACT-CLI-01`: `UpdateCustomerProfileUseCase` → `PATCH /customers/me` (solo permite `nombreContacto`, `telefono`, `correoContacto`; rechaza campos protegidos como `nit`, `razonSocial`, `usuarioId` con `400 VALIDATION_ERROR`).
  4. **Contrato OpenAPI como fuente única de verdad:**
     - Cada servicio define su contrato en **`docs/openapi.yaml`** (`services/customers-service/docs/openapi.yaml` y `services/catalog-service/docs/openapi.yaml`) y lo expone en runtime en `/openapi.yaml`, `/openapi.json` y Swagger UI (`/docs`).
  5. **Separación API Gateway/BFF vs. Microservicios (Cap. 3):** Los clientes web consumen el API Gateway (`mapromet-api-gateway`), no directamente los microservicios internos.

---

## 3. ¿Cómo mantienen los microservicios sin conocerse entre sí (*Keep Microservices Unaware of Each Other*, Cap. 3 y 9)?

- **Pregunta típica del profe:** *"¿Customers o Catalog llaman por HTTP al servicio de Auth para validar el token o al de Pedidos?"*
- **Respuesta directa:**
  - **Cero llamadas síncronas entre microservicios en `customers-service` y `catalog-service`:** Ninguno de los dos importa URLs ni hace `fetch`/`axios` hacia `auth-service`, ni hacia `orders-service`, ni entre ellos.
  - **Autenticación desacoplada y stateless (`ADR-004` / `ADR-005`):**
    - En modo `AUTH_MODE=jwt`, validan localmente el JWT HS256 (firma, expiración, `sub`, `role` y opcionalmente `iss=mapromet-auth` y `aud=mapromet-portal`) mediante `jsonwebtoken`.
    - En modo `AUTH_MODE=gateway-headers`, confían en los headers propagados por el API Gateway validando el secreto interno `X-Gateway-Secret` (`GATEWAY_INTERNAL_SECRET`).
  - **Criterio crítico frente al Sprint 3 del equipo:** Si el equipo conecta después `Orders`/`Requests` llamando síncronamente a `Customers` u `Orders` (`T3T1-70`, `ADR-005`), hay que tener claro que el libro advierte contra el acoplamiento síncrono directo entre microservicios y recomienda orquestar desde el Gateway/BFF o desacoplar vía eventos.

---

## 4. ¿Cómo definieron los límites (*Rightsizing*), Bounded Contexts y evitaron *Shared Kernel* (Cap. 4)?

- **Pregunta típica del profe:** *"¿Por qué no hicieron un solo servicio de Clientes+Catálogo o uno por tabla?"*
- **Respuesta directa:**
  - Aplicamos **Event Storming** (`docs/event-storming/Event_storming_del_Portal_de_Clientes.pdf`) y **DDD Bounded Contexts**: identificamos actores, comandos, eventos de dominio en pasado, políticas y sistemas externos (ERP), resultando 5 contextos equilibrados (`Auth`, `Clientes`, `Catálogo`, `Pedidos`, `Solicitudes`) sin caer en nanoservices por tabla (evitando el exceso que advierte la *Universal Sizing Formula*).
  - **Sin *Shared Kernel* (Cap. 4):** En el Context Map evitamos compartir código de dominio o paquetes acoplados entre repositorios/servicios; `customers-service` y `catalog-service` no dependen de librerías compartidas internas (`packages/platform` fue descartado) ni de tablas ajenas.

---

## 5. Modelo Operativo, Ley de Conway y ADRs (Cap. 1 y 2)

- **Pregunta típica del profe:** *"¿Cómo aplican Conway's Law, Team Topologies y cómo documentan decisiones?"*
- **Respuesta directa:**
  - **ADRs (Cap. 1):** Decisiones trazadas en `ADR-001` a `ADR-006` con contexto, opciones evaluadas, decisión y consecuencias (`docs/adr/ADR_Portal_Clientes_Plasticos_Microservicios.pdf` y archivos `.md` en la rama/repos de Esteban). *(Brecha a reconocer con honestidad: consolidar los `.md` individuales LADR en `main` y aprobar formalmente `ADR-005`/`ADR-006`.)*
  - **Operating Model / Team Topologies (Cap. 2):** Equipo de 5 personas (dentro del rango recomendado de 5–8) con **propiedad única por microservicio** (*you build it, you run it*): Esteban (Auth + Gateway), Gustavo (Customers + Catalog), Shannel (Orders + Requests), Jhon (Infra/QA) y Simón (PM/Admin). *(Brecha honesta de equipo: formalizar el documento y diagrama de Team Topologies en `docs/master/Portal-de-Clientes-Mapromet.docx` §4.)*

---

## 6. Developer Workspace y las 10 Guías del Capítulo 8

- **Pregunta típica del profe:** *"¿Cómo cumplen las guías de workspace del capítulo 8? ¿Por qué ambos servicios están en Node/TypeScript (Rule of Twos)?"*
- **Respuesta directa:**
  - **Rule of Twos vs. decisión consciente (`ADR-002` / `ADR-003`):** El libro recomienda soportar al menos 2 lenguajes/BDs en equipos heterogéneos para no acoplar la plataforma a un stack único. En nuestro caso estandarizamos intencionalmente en Node 22 + TypeScript + PostgreSQL para maximizar productividad en un equipo académico de 5 personas y 1 semestre, manteniendo independencia real de bases, contenedores y contratos HTTP/OpenAPI (por lo que nada impide escribir futuros servicios en Python o Go).
  - **Dockerfiles multi-stage vs. Docker Compose (Guía #6):** Cada servicio tiene su `Dockerfile` multi-stage (`builder` compila TS y genera Prisma; `runner` solo instala dependencias `--omit=dev` y copia `dist/`, `prisma/` y `docs/`) separado de `docker-compose.yml`, el cual además incluye un perfil `--profile dev` (`customers-service-dev` / `catalog-service-dev`) con **hot-reload** (`tsx watch`).
  - **Migraciones fechadas y bloqueo de datos de prueba en producción (Guía #7):**
    - Migraciones SQL fechadas con Prisma (`prisma/migrations/20261211000000_init_catalogo/`, etc.) ejecutadas automáticamente al iniciar el contenedor (`npx prisma migrate deploy`).
    - Ambos `prisma/seed.ts` abortan inmediatamente con código de salida `1` si `NODE_ENV === "production"` (salvo `ALLOW_PRODUCTION_SEED=true`), evitando contaminar o sobrescribir datos productivos.
  - **Tests + Linter + `Makefile` estándar (Guías #8 y #10):**
    - Cada servicio cuenta con pruebas unitarias y de integración HTTP (`vitest` + `supertest`), `eslint` + `prettier`, `tsc --noEmit` y un `Makefile` estándar (`start`, `start-dev`, `stop`, `build`, `clean`, `test`, `lint`, `typecheck`, `migrate`, `seed`, `logs`, `exec`, `docker-test`, `docker-lint`).

---

## 7. Liveness vs. Readiness, Caché de 10 s y 12-Factor App (Cap. 9)

- **Pregunta típica del profe:** *"¿Cuál es la diferencia entre `/health` y `/ready`, y cómo evitan tumbar PostgreSQL si el orquestador hace probes muy seguido?"*
- **Respuesta directa:**
  - **Liveness (`GET /health`):** Verifica únicamente que el proceso HTTP de Node/Express está vivo y responde (`200 { status: "ok", service }`), **sin consultar la base de datos**, para evitar que una caída momentánea de PostgreSQL cause reinicios en cascada del contenedor.
  - **Readiness (`GET /ready`):** Verifica conectividad real a PostgreSQL (`SELECT 1`), devolviendo `200` o `503 { error: { code: "NOT_READY", message } }`.
  - **Caché de 10 segundos y deduplicación (*in-flight*) (Cap. 9, p. 219):** Implementado en `src/infrastructure/http/readiness-cache.ts` (configurable vía `READINESS_CACHE_MS=10000` en `src/config/env.ts`). Si llegan múltiples probes dentro de los 10 s, devuelve el último estado cacheado (`X-Readiness-Cache: hit`) y coalesce llamadas concurrentes para no saturar PostgreSQL.
  - **Twelve-Factor Config:** Toda configuración (`PORT`, `DATABASE_URL`, `AUTH_MODE`, `JWT_SECRET`, `JWT_ISSUER`, `JWT_AUDIENCE`, `READINESS_CACHE_MS`) se inyecta por variables de entorno validadas al arranque con Zod.

---

## 8. CI/CD, Contenedores Agnósticos e Infraestructura Cloud (Cap. 6, 7 y 10)

- **Pregunta típica del profe:** *"¿Cómo liberan sus imágenes y qué diferencia hay entre sus pipelines y lo que propone el libro en los capítulos 6, 7 y 10?"*
- **Respuesta directa y honesta:**
  - **Lo que sí está aplicado en nuestros servicios (Cap. 6 app CI + Cap. 10 build/push de contenedores):**
    - `.github/workflows/ci-services.yml`: ejecuta automáticamente en push/PR `npm ci`, `prisma validate`, `prisma generate`, `eslint`, `prettier --check`, `tsc --noEmit`, `npm run build`, `npm test`, verificación negativa del guard de `seed.ts` en producción, smoke test contra PostgreSQL 16 real (migraciones, seed idempotente, `/health`, `/ready` miss→hit, `/openapi.json`, `/openapi.yaml` y endpoint autenticado) y `docker build`.
    - `.github/workflows/release-images.yml`: ante tags `v*`, `customers-v*` o `catalog-v*`, construye y publica imágenes Docker **agnósticas al entorno** en GitHub Container Registry (`ghcr.io/<owner>/mapromet-customers-service` y `ghcr.io/<owner>/mapromet-catalog-service`), listas para ser consumidas por Helm/Argo CD.
  - **Brecha frente a Cap. 6, 7 y 10 (infraestructura AWS/Kubernetes):**
    - Por alcance académico y decisión de infraestructura del proyecto (`ADR-002` / `T3T1-55..57`), actualmente orquestamos en **Docker + Docker Compose**, no sobre **Terraform + AWS EKS + Helm + Argo CD**. El propio libro señala (Cap. 8 p. 193 y Cap. 12 p. 286) que no es necesario correr Kubernetes en desarrollo local y que EKS tiene costo operacional en etapas tempranas, aunque la arquitectura de imágenes agnósticas + `/health` + `/ready` ya está preparada para dar ese salto.

---

## 9. Seguridad y Aislamiento entre Clientes (`RNF-07`)

- **Pregunta típica del profe:** *"¿Cómo aseguran que el Cliente A nunca lea ni modifique el perfil del Cliente B?"*
- **Respuesta directa:**
  - Tanto `GET /customers/me` como `PATCH /customers/me` extraen la identidad **exclusivamente del `sub` del JWT verificado** (o de `X-User-Id` únicamente cuando `X-Gateway-Secret` coincide en modo `gateway-headers`), **ignorando por completo** query params (`?usuario_id=`, `?cliente_id=`), body o headers suplantados.
  - En `PATCH /customers/me`, Zod `.strict()` bloquea cualquier intento de enviar `nit`, `razonSocial`, `usuarioId` o `role` (`400 VALIDATION_ERROR`).
  - Los DTOs de salida proyectan únicamente campos permitidos (allowlist explícito) y limitan el payload JSON a `16 KiB`. Todo está cubierto por `tests/integration/customer-profile.isolation.test.ts` y `tests/integration/customer-profile.update-and-ready.test.ts`.
