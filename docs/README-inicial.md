

> Conservo este documento como antecedente. Documento la arquitectura vigente de cinco microservicios y API Gateway, y su estado de implementación, en [arquitectura de microservicios](arquitectura-microservicios.md).

# Portal de Clientes — Empresa de Plásticos

## 1. Descripción del proyecto

El Portal de Clientes es una aplicación web orientada a facilitar la interacción entre una empresa dedicada a la fabricación y/o comercialización de productos plásticos y sus clientes.

El sistema busca centralizar la información y ofrecer un espacio donde los clientes puedan consultar información relacionada con sus productos, pedidos y solicitudes, de acuerdo con las funcionalidades que se definan durante el desarrollo del proyecto.

La solución pretende mejorar el acceso a la información, reducir la dependencia de procesos manuales y facilitar la comunicación entre los clientes y la empresa.

LINK DRIVE DOCUMENTACIÓN: https://drive.google.com/drive/folders/1ANIAfNvZDdWzqs6HAvdLBsMkUwnw-TsA?usp=sharing

> **Estado del proyecto:** Fase inicial de análisis, definición de requerimientos y diseño de arquitectura.

## 2. Objetivos

### 2.1. Objetivo general

Diseñar y desarrollar un portal web que permita a los clientes de una empresa de plásticos consultar información y gestionar sus procesos comerciales de manera organizada, segura y eficiente.

### 2.2. Objetivos específicos

- Identificar las necesidades de los clientes y de los usuarios internos de la empresa.
- Definir los requerimientos funcionales, no funcionales y técnicos del sistema.
- Diseñar una arquitectura que facilite el mantenimiento y la evolución de la aplicación.
- Documentar las decisiones de arquitectura mediante ADRs.
- Modelar los principales flujos del sistema utilizando diagramas de secuencia en PlantUML.
- Definir y documentar las Queries y Actions necesarias para la comunicación entre los componentes del sistema.
- Construir progresivamente una solución que cumpla con los requerimientos acordados.

## 3. Alcance inicial

El alcance definitivo se establecerá después del análisis de necesidades y la validación de los requerimientos.

Como propuesta inicial, se evaluarán las siguientes funcionalidades:

- Autenticación e inicio de sesión de clientes.
- Consulta y actualización de información del perfil, según los permisos definidos.
- Consulta del catálogo de productos plásticos.
- Consulta del historial y estado de los pedidos.
- Consulta de información comercial, como cotizaciones o facturas, si la empresa lo requiere.
- Gestión de solicitudes o consultas de los clientes.
- Administración de la información por parte de los usuarios internos autorizados.

Estas funcionalidades son propuestas preliminares y deberán confirmarse con el equipo y con las necesidades del proyecto.

## 4. Requerimientos del sistema

Los requerimientos se organizarán en tres categorías: funcionales, no funcionales y técnicos. También podrán agruparse en épicas para facilitar su planificación.

### 4.1. Requerimientos funcionales

| ID | Requerimiento | Prioridad inicial |
|---|---|---|
| RF-01 | El sistema permitirá a los clientes iniciar sesión de forma segura. | Alta |
| RF-02 | El sistema permitirá consultar y visualizar la información del perfil del cliente. | Alta |
| RF-03 | El sistema permitirá consultar el catálogo de productos disponibles. | Media |
| RF-04 | El sistema permitirá consultar los pedidos asociados al cliente autenticado. | Alta |
| RF-05 | El sistema permitirá consultar el estado de los pedidos. | Alta |
| RF-06 | El sistema permitirá registrar y consultar solicitudes de los clientes. | Media |
| RF-07 | El sistema permitirá a los usuarios autorizados administrar la información correspondiente a su rol. | Media |

**Nota:** Los requerimientos anteriores son una propuesta inicial. Se deben validar, precisar y ajustar según las necesidades reales de la empresa.

### 4.2. Requerimientos no funcionales

| ID | Requerimiento | Descripción |
|---|---|---|
| RNF-01 | Seguridad | Proteger las credenciales y restringir el acceso según roles y permisos. |
| RNF-02 | Rendimiento | Definir un tiempo máximo aceptable de respuesta para las operaciones principales. |
| RNF-03 | Usabilidad | Ofrecer una interfaz clara, intuitiva y fácil de utilizar. |
| RNF-04 | Disponibilidad | Establecer el nivel de disponibilidad esperado para el portal. |
| RNF-05 | Mantenibilidad | Mantener el código y la documentación organizados y comprensibles. |
| RNF-06 | Compatibilidad | Definir los navegadores y dispositivos que deberá soportar la aplicación. |
| RNF-07 | Protección de datos | Evitar que un cliente acceda a información perteneciente a otros clientes. |

Los valores medibles de rendimiento, disponibilidad y compatibilidad se establecerán durante el análisis técnico.

### 4.3. Requerimientos técnicos

- Definir una arquitectura que separe las responsabilidades de presentación, lógica de negocio y acceso a datos.
- Seleccionar las tecnologías para el frontend, backend y almacenamiento de datos.
- Definir un mecanismo seguro de autenticación y autorización.
- Establecer convenciones para el desarrollo, el control de versiones y la documentación.
- Documentar las decisiones técnicas relevantes mediante ADRs.
- Modelar los flujos principales con diagramas de secuencia en PlantUML.
- Definir un formato estándar para las Queries y Actions.
- Establecer una estrategia de pruebas y validación de requerimientos.

## 5. Épicas iniciales

| ID | Épica | Descripción |
|---|---|---|
| EP-01 | Acceso y seguridad | Gestionar la autenticación, las sesiones y los permisos. |
| EP-02 | Perfil del cliente | Consultar y administrar la información permitida del cliente. |
| EP-03 | Catálogo de productos | Consultar los productos ofrecidos por la empresa. |
| EP-04 | Gestión de pedidos | Consultar los pedidos y su estado. |
| EP-05 | Solicitudes de clientes | Registrar y consultar solicitudes comerciales o de soporte. |
| EP-06 | Administración | Gestionar la información del sistema mediante usuarios autorizados. |

Las épicas se descompondrán posteriormente en historias de usuario y tareas técnicas.

## 6. Arquitectura inicial

La arquitectura se definirá progresivamente a partir de los requerimientos y las decisiones del equipo.

Como punto de partida, se propone evaluar una arquitectura por capas con los siguientes componentes:

- **Frontend:** interfaz web con la que interactúan los clientes y usuarios internos.
- **Backend o API:** recibe las solicitudes, valida los datos y aplica las reglas de negocio.
- **Capa de aplicación:** coordina los casos de uso mediante las operaciones que se definan.
- **Capa de dominio:** contiene las reglas y entidades principales del negocio.
- **Capa de persistencia:** permite almacenar y consultar la información en la base de datos.

### 6.1. Diagrama conceptual

```text
+---------------------------+
|     Cliente / Usuario     |
+-------------+-------------+
              |
              v
+---------------------------+
|         Frontend          |
|       Interfaz web        |
+-------------+-------------+
              |
              v
+---------------------------+
|       Backend / API       |
+-------------+-------------+
              |
              v
+---------------------------+
|  Lógica de aplicación     |
|  y reglas del negocio     |
+-------------+-------------+
              |
              v
+---------------------------+
|   Capa de persistencia    |
+-------------+-------------+
              |
              v
+---------------------------+
|       Base de datos       |
+---------------------------+
```

Este diagrama representa una propuesta conceptual, no una arquitectura definitiva. Las tecnologías, los límites entre componentes y los mecanismos de comunicación están pendientes de decisión.

## 7. ADRs (Architecture Decision Records)

Los ADRs documentarán las decisiones técnicas y arquitectónicas importantes del proyecto.

Cada ADR deberá incluir:

- Identificador y título.
- Contexto y problema que se desea resolver.
- Decisión tomada.
- Alternativas consideradas.
- Consecuencias positivas y negativas.
- Estado de la decisión.

Los ADRs se almacenarán en la carpeta `docs/adr/`.

### 7.1. Decisiones por documentar

| ID | Decisión | Estado |
|---|---|---|
| ADR-001 | Selección de la arquitectura del sistema. | Pendiente |
| ADR-002 | Selección de las tecnologías del frontend y backend. | Pendiente |
| ADR-003 | Selección del motor de base de datos. | Pendiente |
| ADR-004 | Estrategia de autenticación y autorización. | Pendiente |

Estos documentos se crearán cuando el equipo haya analizado y acordado cada decisión.

## 8. Diagramas de secuencia

Los diagramas de secuencia se elaborarán con PlantUML y se almacenarán en `docs/diagrams/sequence/`.

Los primeros flujos que se propone modelar son:

- Inicio de sesión de un cliente.
- Consulta del catálogo de productos.
- Consulta de pedidos.
- Consulta del estado de un pedido.
- Registro de una solicitud del cliente.

Cada diagrama mostrará los participantes, los mensajes intercambiados y el flujo principal del caso de uso, incluyendo las validaciones y los escenarios alternativos relevantes.

Los diagramas se almacenarán en archivos con extensión `.puml`.

## 9. Queries y Actions

Las Queries y Actions se documentarán utilizando el formato estándar que establezca el equipo o la asignatura.

Como organización inicial, se propone separar:

- **Queries:** operaciones destinadas a consultar información sin modificar el estado del negocio.
- **Actions:** operaciones que ejecutan una acción o modifican el estado del negocio.

### 9.1. Queries propuestas

| Nombre | Propósito |
|---|---|
| `GetCustomerProfile` | Consultar el perfil del cliente autenticado. |
| `GetProductCatalog` | Consultar el catálogo de productos. |
| `GetCustomerOrders` | Consultar los pedidos del cliente. |
| `GetOrderStatus` | Consultar el estado de un pedido. |

### 9.2. Actions propuestas

| Nombre | Propósito |
|---|---|
| `LoginCustomer` | Iniciar el proceso de autenticación. |
| `UpdateCustomerProfile` | Actualizar la información permitida del perfil. |
| `CreateCustomerRequest` | Registrar una solicitud del cliente. |

Estos nombres son ilustrativos. Su estructura, parámetros, respuestas, validaciones y manejo de errores se definirán siguiendo el formato estándar solicitado por la asignatura.

## 10. Tecnologías

Las tecnologías del proyecto están pendientes de selección.

| Componente | Tecnología | Estado |
|---|---|---|
| Frontend | Por definir | Pendiente |
| Backend / API | Por definir | Pendiente |
| Base de datos | Por definir | Pendiente |
| Diagramas | PlantUML | Propuesto |
| Control de versiones | Git y GitHub | Definido |
| Pruebas | Por definir | Pendiente |

## 11. Estructura del repositorio

La estructura inicial propuesta para organizar el proyecto es la siguiente:

```text
portal-clientes-plasticos/
├── README.md
├── docs/
│   ├── requirements/
│   │   ├── functional-requirements.md
│   │   ├── non-functional-requirements.md
│   │   └── technical-requirements.md
│   ├── adr/
│   │   └── README.md
│   ├── diagrams/
│   │   └── sequence/
│   └── queries-actions/
│       └── README.md
├── src/
└── tests/
```

Esta estructura es inicial y podrá ajustarse cuando se definan las tecnologías y la organización del código.

## 12. Equipo de trabajo

| Integrante | Responsabilidad |
|---|---|
| Shannel Bejarano - 2379498 - [Nel10](https://github.com/Nel10) | Por definir |
| Juan Esteban Campiño - 2368228 - [Esteban4-CRo](https://github.com/Esteban4-CRo) | Por definir |
| Gustavo Salazar Urrutia - 2460579 - [Miuted-wakeup](https://github.com/Miuted-wakeup) | Por definir |
| Simon Sepulveda Velasco - 2460266 - [Sepul11](https://github.com/Sepul11) | Por definir |
| Jhon Deibyd Tabares Huertas - 2260175 [JhonDeibydTabares](https://github.com/JhonDeibydTabares) | Por definir |

Las responsabilidades se asignarán de común acuerdo entre los integrantes del equipo.

## 13. Estado del proyecto

- [x] Crear la estructura inicial de documentación.
- [ ] Validar la descripción y el alcance del proyecto.
- [ ] Definir los requerimientos funcionales.
- [ ] Definir los requerimientos no funcionales.
- [ ] Definir los requerimientos técnicos y las épicas.
- [ ] Seleccionar la arquitectura y las tecnologías.
- [ ] Documentar los ADRs.
- [ ] Elaborar los diagramas de secuencia en PlantUML.
- [ ] Documentar las Queries y Actions con el formato estándar.
- [ ] Implementar las funcionalidades acordadas.
- [ ] Realizar pruebas y validar los requerimientos.

## 14. Contribuciones

Todos los integrantes deberán trabajar sobre el repositorio compartido, mantener la documentación actualizada y registrar los cambios realizados mediante Git.

Las convenciones de ramas, commits y revisión de cambios serán acordadas por el equipo.

## 15. Consideraciones finales

Este README es un documento vivo. Su contenido se actualizará conforme avance el análisis, el diseño, la implementación y las pruebas del Portal de Clientes.

Las funcionalidades, tecnologías y decisiones arquitectónicas descritas como propuestas deberán validarse antes de considerarse definitivas.

## Job Stories

Las nueve Job Stories propuestas para el análisis del proyecto se encuentran en la carpeta [JobStories/](JobStories/).
