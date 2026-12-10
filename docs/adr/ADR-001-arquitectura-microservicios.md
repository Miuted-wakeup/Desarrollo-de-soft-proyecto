# 2. ADR-001: Selección de la arquitectura del sistema

Fuente: [registro original](ADR_Portal_Clientes_Plasticos_Microservicios.pdf), 31 de octubre de 2026. Separación documental de T3T1-17; se conservan las decisiones aceptadas. Las figuras y tablas diagramadas se consultan en el PDF original.

## Identificador y título

ADR-001 — Adopción de una arquitectura de microservicios para el Portal de Clientes.

## Contexto y problema

El README (sección 6) plantea evaluar una arquitectura con componentes de frontend,
backend/API, lógica de aplicación, dominio y persistencia, pero aún no se había decidido
formalmente cómo organizarla. El sistema debe separar claramente la presentación, las reglas

de negocio y el acceso a datos (RT: «Definir una arquitectura que separe las responsabilidades
de presentación, lógica de negocio y acceso a datos»). Además, las épicas del README
(acceso, catálogo, pedidos, solicitudes) son dominios con ritmos de cambio y niveles de uso
distintos, y el equipo necesita trabajar en paralelo sin que el avance de una parte bloquee a las
demás.

## Decisión tomada

Se adopta una arquitectura de microservicios. Cada servicio corresponde a un dominio del
negocio, contiene su propia lógica de aplicación y de dominio, y es el único dueño de su base
de datos. Los servicios definidos se describen en la Tabla 1.
 El frontend no se comunica directamente con los servicios, sino a través de un API
Gateway que valida el token de acceso, aplica la autorización y enruta cada Query o Action al
servicio responsable. Dentro de cada servicio se conserva la separación en capas de aplicación,
dominio y persistencia, de modo que las reglas de negocio siguen aisladas de los detalles de
infraestructura. Los servicios se comunican de forma sincrónica mediante API REST en esta
primera fase. La Figura 1 muestra la arquitectura completa, incluyendo dónde se ubican las
decisiones de las ADR-002, ADR-003 y ADR-004.
Tabla 1
Microservicios del Portal de Clientes
 Servicio
Responsabilidad
Operaciones (Queries y Actions)
Épica
Autenticación
Inicio de sesión, emisión y
renovación de tokens
LoginCustomer (Action)
EP-01
Clientes
Perfil y datos del cliente
GetCustomerProfile (Query);
UpdateCustomerProfile (Action)
EP-02
Catálogo
Productos e información
comercial
GetProductCatalog (Query)
EP-03
Pedidos
Historial y estado de los pedidos
GetCustomerOrders, GetOrderStatus
(Queries)
EP-04
Solicitudes
Registro de solicitudes de servicio
CreateCustomerRequest (Action)
EP-05
Nota. Elaboración propia a partir de las épicas, Queries y Actions del README. La correspondencia entre
servicios y épicas es una propuesta de partida.

Figura 1
Arquitectura de microservicios propuesta para el Portal de Clientes
 Cliente / usuario
Navegador web del cliente o del usuario interno
Frontend (presentación)
React + TypeScript  -  ADR-002
API Gateway  -  ADR-001 / ADR-004
Valida el JWT, aplica RBAC y enruta cada Query y Action al servicio
Microservicios (cada uno con su lógica de aplicación, dominio y base de datos propia)
Servicio de
autenticación
 Login, emisión
 de tokens
PostgreSQL
 BD propia
Servicio de
 clientes
 Perfil del
 cliente
PostgreSQL
 BD propia
Servicio de
 catálogo
Productos y
información comercial
PostgreSQL
 BD propia
Servicio de
 pedidos
Pedidos y
su estado
PostgreSQL
 BD propia
Servicio de
solicitudes
 Solicitudes
 del cliente
PostgreSQL
 BD propia
Nota. Elaboración propia a partir del diagrama conceptual del README (sección 6.1) y de las decisiones de
las ADR-001 a ADR-004.

## Alternativas consideradas

(a) Monolito en capas (N-tier): es más simple de desplegar y operar, y fue la opción inicial
del README. Se descarta porque todos los dominios se despliegan y escalan juntos, y porque
cualquier cambio obliga a volver a desplegar todo el sistema. (b) Monolito modular: conserva
un solo despliegue con módulos internos separados; es un punto intermedio, pero no permite
escalado ni despliegue independiente por dominio. (c) Arquitectura hexagonal dentro de un
monolito: aísla mejor el dominio mediante puertos y adaptadores, pero no resuelve el

despliegue independiente; puede aplicarse más adelante dentro de cada servicio.

## Consecuencias

Positivas: cada servicio puede desarrollarse, desplegarse y escalarse de forma independiente;
por ejemplo, el catálogo, que se consulta con mucha frecuencia, puede escalar sin afectar a los
pedidos. Cada integrante o pareja puede responsabilizarse de uno o más servicios, y un fallo en
un servicio no tiene por qué dejar fuera de línea todo el portal. Se favorece además la
mantenibilidad (RNF-05), que Bass et al. (2021) describen como una de las tácticas para
aumentar la modificabilidad de un sistema al separar la interfaz de la implementación.
Negativas: aumenta la complejidad operativa (varios despliegues, comunicación entre
servicios, monitoreo), aparecen problemas de consistencia entre bases de datos distintas y las
llamadas por red agregan latencia y posibles puntos de fallo (Newman, 2021). Para mitigarlo,
el equipo usará contenedores (Docker), un único repositorio (monorepo) y comunicación
REST sencilla en esta primera fase. Si la complejidad superara la capacidad del equipo,
convendría revisar esta decisión.

## Estado

Aceptada. Satisface el requerimiento técnico de separación de responsabilidades y las épicas
EP-01 a EP-06 del README.
