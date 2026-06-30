# Guía Completa del Backend

## 1. Qué es este proyecto

Este proyecto es una **foundation profesional de backend** construida con NestJS para servir como base de un sistema grande, pero **sin amarrarse todavía a un negocio específico**.

La idea central no fue construir un CRUD aislado ni una API rápida para una sola necesidad. La idea fue construir una base que permita:

- agregar dominios de negocio reales más adelante
- crecer sin romper la arquitectura
- separar correctamente responsabilidades
- mantener seguridad, mantenibilidad y testabilidad desde el inicio
- evitar tener que rehacer la base cuando el proyecto empiece a escalar

Por eso el resultado actual no está pensado como “una app final”, sino como un **backend platform foundation** sobre la cual luego pueden vivir módulos de negocio reales.

---

## 2. Objetivo arquitectónico

La arquitectura elegida fue:

- **Domain-Oriented Modular Monolith**
- organización **por dominio primero** y **por capa después**
- módulos separados por:
  - `presentation`
  - `application`
  - `domain`
  - `infrastructure`

### Por qué se pensó así

Esta decisión se tomó para evitar el problema clásico de muchos proyectos NestJS pequeños o medianos:

- `controllers/`
- `services/`
- `entities/`
- `dto/`

todo a nivel global, mezclando cosas de muchos dominios.

Ese estilo funciona al inicio, pero cuando el sistema crece:

- aumenta el acoplamiento
- se hace más difícil ubicar la lógica
- se vuelve más fácil romper otros módulos
- se hace difícil preparar el proyecto para monorepo o separación futura

Con orientación por dominio:

- cada módulo encapsula su problema
- los límites son más claros
- se puede crecer por capacidades reales
- es más fácil evolucionar a monorepo después

---

## 3. Stack técnico usado

El backend fue construido con:

- `NestJS`
- `TypeScript`
- `TypeORM`
- `MySQL`
- `class-validator`
- `class-transformer`
- `@nestjs/config`
- `Swagger / OpenAPI`
- `Passport JWT`
- JWT con cookies `HttpOnly`
- refresh tokens con rotación
- RBAC por roles y permisos
- migraciones
- soft delete
- logging estructurado base
- base preparada para observabilidad futura

### Por qué este stack

- **NestJS** da una estructura fuerte para modularidad, DI, guards, interceptors y bootstrap profesional.
- **TypeScript** permite endurecer contratos y reducir errores de integración entre capas.
- **TypeORM** permite un modelo relacional claro, entidades, migraciones y transacciones con MySQL.
- **MySQL** es una base relacional estable para identidad, auditoría, permisos y consistencia transaccional.
- **class-validator** y **class-transformer** ayudan a validar entrada en controllers y evitar basura entrando al sistema.
- **Swagger** deja la API preparada para documentación y consumo profesional.
- **Passport JWT** simplifica la estrategia de autenticación con una forma estándar en NestJS.

---

## 4. Estructura del proyecto

La raíz funcional del proyecto quedó organizada así:

- `src/main.ts`
- `src/app.module.ts`
- `src/bootstrap/`
- `src/config/`
- `src/common/`
- `src/infrastructure/`
- `src/modules/`
- `test/`
- `docs/`

### Significado de cada carpeta

#### `src/main.ts`

Es el punto de entrada del proceso Node. Su trabajo es simple:

- llamar al bootstrap
- capturar errores de arranque
- registrar fallo si la app no logra iniciar

Se dejó pequeño a propósito para que la lógica de inicialización viva en `bootstrap/`.

#### `src/bootstrap/`

Aquí vive la inicialización real de Nest:

- creación de la app
- logger
- CORS
- cookies
- `ValidationPipe`
- Swagger
- escucha del servidor

### Por qué se separó

Porque el bootstrap real crece con el tiempo y no conviene meter todo en `main.ts`.  
Separarlo hace más limpia la entrada del proceso y facilita endurecer el startup.

#### `src/config/`

Aquí está la configuración centralizada:

- `app.config.ts`
- `auth.config.ts`
- `database.config.ts`
- `cache.config.ts`
- `queue.config.ts`
- `env.validation.ts`

### Por qué se hizo así

Porque una base grande no debe leer `process.env` de forma dispersa en servicios arbitrarios.  
La configuración debe:

- estar tipada
- centralizada
- validada
- fallar rápido si falta algo importante

#### `src/common/`

Aquí solo viven cosas **verdaderamente transversales**:

- auth cross-cutting
- contratos compartidos de aplicación
- filtros HTTP globales
- helpers HTTP
- observabilidad

### Por qué no se usó `common` para todo

Porque `common` mal usado se vuelve un basurero global.  
Aquí se reservó solo para piezas que realmente deben ser compartidas entre muchos módulos.

#### `src/infrastructure/`

Aquí vive infraestructura técnica compartida, principalmente:

- integración con TypeORM
- configuración del datasource
- entidades base
- transacciones compartidas
- migraciones

#### `src/modules/`

Aquí viven los dominios actuales:

- `auth`
- `users`
- `roles`
- `permissions`
- `audit`
- `health`

Cada uno se organizó por capas internas.

#### `test/`

Contiene las pruebas automatizadas:

- pruebas de filtros
- observabilidad
- auditoría
- health
- servicios de identidad
- controllers
- guards
- contratos de paginación

#### `docs/`

Aquí se dejaron documentos técnicos por fase para explicar decisiones importantes de la foundation.

---

## 5. Cómo está pensada la arquitectura interna de cada módulo

Cada módulo sigue esta idea:

- `presentation`: HTTP, controllers, DTOs, Swagger, validación
- `application`: casos de uso, servicios, contratos, orquestación
- `domain`: conceptos del dominio puro, enums, reglas puras
- `infrastructure`: TypeORM, persistencia, adaptadores, estrategias técnicas

### Por qué esta separación importa

#### `presentation`

No debe contener lógica de negocio.  
Solo adapta HTTP al lenguaje del sistema.

#### `application`

Aquí vive la lógica de casos de uso.  
Es la capa que decide:

- qué repositorios usar
- qué validaciones de negocio ejecutar
- cuándo publicar eventos
- cuándo abrir una transacción

#### `domain`

Se reservó para lo más puro del modelo.  
En esta base todavía no hay un dominio empresarial complejo, así que esta capa está deliberadamente liviana.

#### `infrastructure`

Aquí vive lo que depende de tecnología concreta:

- TypeORM
- MySQL
- Passport
- JWT
- detalles de persistencia

Esto evita mezclar reglas de negocio con detalles de framework o base de datos.

---

## 6. Fases implementadas en esta base

El backend fue construido por fases, y cada fase resolvió un bloque distinto del foundation.

### Fase 1

Se creó la estructura profesional del proyecto:

- módulos base
- capas internas
- archivos `.module.ts`
- separación por dominio

### Fase 2

Se implementó la configuración centralizada:

- configs tipados
- carga global con `ConfigModule`
- validación fuerte del entorno
- fail fast

### Fase 3

Se construyó la base de persistencia de identidad:

- `users`
- `roles`
- `permissions`
- `user_roles`
- `role_permissions`
- `refresh_tokens`
- `audit_logs`

Con:

- UUID
- índices
- relaciones claras
- timestamps
- soft delete donde aplica
- migraciones

### Fase 4

Se construyó el núcleo de seguridad:

- `JwtStrategy`
- `AuthGuard`
- `RolesGuard`
- `@Roles`
- `@CurrentUser`
- login
- refresh token rotation
- cookies `HttpOnly`
- sesión revocable con `tokenVersion`

### Fase 5

Se endureció la base:

- filtro global de excepciones
- formato uniforme de errores
- logging estructurado
- health check
- auditoría base
- primeras pruebas

### Fase 6

Se convirtió la base de identidad en un núcleo usable:

- crear usuario
- obtener usuario
- listar usuarios
- activar/desactivar usuario
- soft delete
- asignar/remover roles de usuario
- asignar/remover permisos de rol

### Fase 7

Se reforzó la capa de plataforma:

- contratos reutilizables de paginación
- filtros y sorting base
- respuestas paginadas consistentes
- transaction manager compartido
- soporte por permisos además de roles
- seam de request context
- mejora de auditoría/observabilidad
- convenciones de pruebas compartidas

---

## 7. Configuración y bootstrap

### `app.module.ts`

Es el ensamblador principal del sistema.

Importa:

- `ConfigModule`
- `ObservabilityCommonModule`
- `DatabaseModule`
- módulos de dominio

Además registra:

- `GlobalHttpExceptionFilter`
- `RequestTracingMiddleware`

### Por qué así

Porque `AppModule` debe ser el lugar donde se ensambla el sistema, no donde se mete lógica de negocio.

### `bootstrap/app-bootstrap.ts`

Aquí se configura:

- logger estructurado
- `globalPrefix`
- CORS
- cookies
- validación global
- Swagger
- shutdown hooks

### Decisiones importantes

- `ValidationPipe` con `whitelist`, `transform`, `forbidNonWhitelisted`
  - evita propiedades no permitidas
  - transforma tipos útiles
  - endurece entrada HTTP
- `cookie-parser`
  - necesario para JWT en cookies
- `bufferLogs` + logger estructurado
  - permite controlar mejor el startup y el formato de logs

---

## 8. Validación del entorno

`src/config/env.validation.ts` valida variables como:

- app
- CORS
- Swagger
- DB
- JWT
- cookies
- cache
- queue

### Por qué se hizo tan estricto

Porque en sistemas grandes los errores de configuración son una fuente enorme de fallos:

- secretos faltantes
- puertos mal puestos
- CORS inseguros
- cookies mal configuradas
- DB sin nombre o usuario

Entonces aquí se decidió:

- convertir tipos
- validar rangos
- exigir mínimos razonables
- lanzar error antes de levantar la app si algo está mal

También hay validaciones de coherencia, por ejemplo:

- no permitir `CORS_ALLOWED_ORIGINS='*'` si `credentials=true`
- exigir `COOKIE_SECURE=true` si `SameSite=None`

Eso protege contra configuraciones inseguras.

---

## 9. Base de datos y persistencia

La base fue pensada sobre MySQL con TypeORM.

### Principios de persistencia usados

- `synchronize: false`
- uso de migraciones
- UUID para ids
- índices explícitos
- soft delete donde tiene sentido
- entidades base compartidas

### Entidades base

En `src/infrastructure/database/entities/` existen:

- `BasePersistenceEntity`
- `SoftDeletablePersistenceEntity`

### Por qué

Porque muchas tablas comparten:

- `id`
- `createdAt`
- `updatedAt`
- opcionalmente `deletedAt`

Extraer eso evita repetición y mantiene consistencia.

### Modelo actual principal

#### `users`

Guarda:

- email
- password hash
- status
- tokenVersion
- timestamps
- soft delete

#### `roles`

Guarda:

- code
- name
- description

#### `permissions`

Guarda:

- code
- name
- description

#### `user_roles`

Puente explícito entre usuarios y roles.

#### `role_permissions`

Puente explícito entre roles y permisos.

#### `refresh_tokens`

Guarda:

- hash del token
- familia
- expiración
- uso
- revocación
- metadatos de IP y user agent

#### `audit_logs`

Guarda trazabilidad de eventos internos:

- actor
- evento
- recurso
- outcome
- requestId
- correlationId
- metadata
- occurredAt

### Por qué las tablas puente son explícitas

Porque en sistemas serios suele ser mejor tener control completo de:

- índices
- timestamps
- extensibilidad futura
- trazabilidad

En lugar de depender de una relación many-to-many implícita.

---

## 10. Módulo Auth

El módulo `auth` es el núcleo de autenticación.

### Qué hace

- login
- refresh
- emisión de access token
- emisión de refresh token
- almacenamiento seguro del refresh token hasheado
- rotación del refresh token
- detección de reutilización
- revocación por `tokenVersion`

### Flujo de login

1. llega email y password
2. se busca el usuario con password hash
3. se verifica password
4. se valida que el usuario esté activo
5. se genera access token
6. se genera refresh token
7. se guarda el refresh token hasheado en DB
8. se escriben cookies `HttpOnly`

### Flujo de refresh

1. se lee cookie del refresh token
2. se valida firma y estructura
3. se hashea y compara contra DB
4. se verifica estado del usuario
5. se compara `tokenVersion`
6. se detecta si el token ya fue revocado o reutilizado
7. se rota a un nuevo refresh token
8. se devuelve nueva sesión

### Por qué se pensó así

Porque esta base quería evitar un esquema inseguro como:

- guardar refresh tokens en plaintext
- confiar en datos del frontend
- no tener revocación de sesión
- no detectar replay/reuse

La combinación elegida:

- access token corto
- refresh token largo
- refresh token hasheado en DB
- rotación
- `tokenVersion`

da una base mucho más seria para autenticación.

---

## 11. Estrategia JWT

`JwtStrategy` fue configurada para leer el token desde **cookies HttpOnly**.

### Qué valida

- firma
- issuer
- audience
- expiración
- usuario existente
- usuario activo
- coincidencia de `tokenVersion`

### Por qué esto importa

Aunque el JWT sea válido criptográficamente, si:

- el usuario ya no existe
- el usuario está inactivo
- la sesión fue revocada

entonces igual debe rechazarse.

Por eso la estrategia no confía solo en el token: también vuelve a leer estado desde backend.

---

## 12. Autorización: roles y permisos

La autorización se construyó en dos niveles.

### Nivel 1: Roles

Con:

- `@Roles`
- `RolesGuard`

Sirve para reglas amplias como:

- `platform-admin`

### Nivel 2: Permisos

Con:

- `@Permissions`
- `@PermissionMatch`
- `PermissionsGuard`

Sirve para preparar reglas más finas futuras.

### Por qué se diseñó así

Solo roles es demasiado grueso cuando el sistema crece.  
Solo permisos desde el inicio puede ser innecesario si todavía no hay dominios complejos.

Entonces la base quedó preparada para ambos:

- roles para coarse-grained authorization
- permisos para fine-grained authorization

---

## 13. Módulo Users

`users` dejó de ser solo una entidad y pasó a ser un núcleo de gestión de identidades.

### Casos de uso implementados

- crear usuario
- obtener usuario por id
- listar usuarios
- activar usuario
- desactivar usuario
- soft delete

### Reglas aplicadas

- no email duplicado
- usuarios inactivos o borrados no se tratan como identidades activas
- desactivar o borrar afecta acceso
- los endpoints administrativos requieren rol de plataforma

### Por qué se pensó así

Porque la identidad es una base transversal del sistema.  
No conviene dejar usuarios como un CRUD tonto; deben existir reglas de acceso, ciclo de vida y revocación.

---

## 14. Módulo Roles y Permissions

Estos módulos modelan la base del RBAC.

### Users ↔ Roles

Se implementó:

- asignar rol a usuario
- quitar rol a usuario
- listar roles del usuario

### Roles ↔ Permissions

Se implementó:

- asignar permiso a rol
- quitar permiso de rol
- listar permisos del rol

### Reglas aplicadas

- no duplicar asignaciones
- no operar sobre recursos inexistentes

### Por qué

Porque RBAC debe ser consistente y predecible.  
Duplicados o asignaciones ambiguas complican auditoría, mantenimiento y verificación de acceso.

---

## 15. Módulo Audit

El módulo `audit` captura eventos importantes del sistema.

### Qué registra

- login exitoso
- login fallido
- refresh exitoso
- refresh fallido
- creación de usuario
- activación/desactivación
- soft delete
- asignación/remoción de roles
- asignación/remoción de permisos

### Cómo se dispara

No desde controllers, sino a través de **publishers de eventos internos** conectados desde application hacia infrastructure.

### Por qué así

Si los controllers escribieran auditoría directamente:

- habría más acoplamiento
- la lógica HTTP se contaminaría
- sería más difícil reusar casos de uso

Con publishers:

- application expresa que ocurrió algo
- infrastructure decide cómo persistirlo

Eso es mucho más limpio.

---

## 16. Módulo Health

Este módulo ofrece un endpoint de salud simple pero útil.

### Qué hace

- verifica conectividad de base de datos
- devuelve estado general
- incluye timestamp

### Por qué se incluyó

Porque incluso una base genérica necesita un punto mínimo de verificación operativa:

- monitoreo
- readiness básica
- troubleshooting

---

## 17. Manejo global de errores

`GlobalHttpExceptionFilter` unifica el formato de error.

### Qué resuelve

- errores HTTP normales
- errores de validación
- errores de base de datos comunes
- errores inesperados

### Qué evita

- exponer detalles internos de SQL
- filtrar mensajes inseguros al cliente
- tener respuestas inconsistentes por cada controller

### Formato

La respuesta incluye:

- `success: false`
- `error.code`
- `error.message`
- `meta`
  - timestamp
  - path
  - method
  - statusCode
  - requestId
  - correlationId

### Por qué se hizo así

Porque una API grande necesita:

- consistencia
- trazabilidad
- seguridad

y no debe filtrar internals del sistema al consumidor.

---

## 18. Observabilidad y logging

La observabilidad base vive en `common/observability`.

### Piezas principales

- `StructuredLoggerService`
- `HttpLoggingInterceptor`
- `RequestTracingMiddleware`
- helpers de metadata de request
- seam de `RequestContextAccessor`

### Qué hace el middleware de tracing

Genera o propaga:

- `requestId`
- `correlationId`

y los deja disponibles para:

- respuesta HTTP
- logging
- auditoría

### Qué hace el interceptor HTTP

Registra:

- método
- path
- statusCode
- duración
- ip
- userAgent
- actorUserId

### Por qué se pensó así

Porque una base seria no debería esperar a “cuando haya problemas” para recién pensar en trazabilidad.

Esta base ya quedó lista para:

- correlacionar requests
- seguir errores
- enriquecer logs
- evolucionar a OpenTelemetry más adelante

---

## 19. Request context preparado para AsyncLocalStorage

En la fase 7 se agregó un seam de contexto:

- `RequestContextAccessor`

y una implementación neutra:

- `NoopRequestContextAccessor`

### Por qué no se usó request-scoped provider

Porque `request-scoped` en Nest puede introducir:

- más overhead
- más complejidad en DI
- propagación más cara

La base quedó preparada para que en el futuro se pueda implementar una versión con `AsyncLocalStorage` sin cambiar todos los servicios de negocio.

Esa decisión es importante porque protege la arquitectura a futuro.

---

## 20. Transaction manager compartido

En la fase 7 se añadió:

- `ApplicationTransactionManager`
- `TypeOrmApplicationTransactionManager`

### Qué problema resuelve

Antes, algunos flujos multi-write podían resolverse con seams más específicos.  
Ahora existe una frontera transaccional compartida a nivel de plataforma.

### Ejemplo real

En users:

- desactivar usuario
- actualizar estado
- incrementar `tokenVersion`
- revocar refresh tokens activos

todo debe ocurrir atómicamente.

### Por qué se hizo así

Porque la aplicación debe orquestar el caso de uso, pero la mecánica transaccional debe seguir siendo detalle de infraestructura.

Ese balance es exactamente lo que se quería lograr.

---

## 21. Contratos reutilizables de plataforma

Se agregaron contratos compartidos para que futuros módulos no reinventen lo mismo:

- paginación offset
- metadata de paginación
- sorting
- filtering base
- respuesta paginada consistente

### Por qué

Si cada dominio inventa su propio formato:

- el backend se vuelve inconsistente
- los consumidores tienen que adaptarse a muchas variantes
- mantener tests y documentación se hace más difícil

La idea aquí fue definir una base reusable y predecible.

---

## 22. Request/actor context sin acoplar negocio a Express

Se creó un helper compartido:

- `createActorRequestContext`

### Qué hace

Convierte datos de HTTP a un objeto simple con:

- actorUserId
- requestId
- correlationId
- ip
- userAgent

### Por qué

Porque application no debe depender de `Request` de Express.

Así:

- presentation adapta transporte
- application recibe un contrato limpio

Ese patrón protege mucho la mantenibilidad.

---

## 23. Repositorios y persistencia

Los repositorios están definidos como **abstracciones** en `application` y su implementación vive en `infrastructure`.

### Por qué

Porque application debe depender de contratos, no de TypeORM directamente.

Eso:

- baja acoplamiento
- facilita pruebas
- protege la lógica de negocio de cambios técnicos

También en fase 7 se adaptaron varios repositorios para aceptar contexto transaccional opcional.

---

## 24. Testing

La base ya tiene pruebas automatizadas útiles.

### Qué se prueba

- filtro global de errores
- interceptor de logging
- auditoría
- health check
- guards de permisos
- contratos de paginación
- servicios de users
- servicios de roles
- controllers de users y roles

### Convenciones añadidas

En `test/support/` existen helpers compartidos para:

- actor/request context
- usuario autenticado fake
- transaction manager fake

### Por qué esto importa

Porque una foundation sin pruebas solo parece sólida.  
Las pruebas ayudan a comprobar:

- reglas de identidad
- forma de errores
- comportamiento de guards
- consistencia de paginación
- uso correcto de transacciones

---

## 25. Por qué no se metió todavía dominio de negocio

Esto fue intencional.

No se quiso llenar la base con conceptos como:

- restaurante
- pedidos
- inventario
- ventas
- reservas

porque eso sesga la plataforma demasiado pronto.

La meta fue construir primero:

- identidad
- seguridad
- persistencia seria
- observabilidad
- convenciones de plataforma

y luego dejar que el negocio real se monte encima.

### Por qué es una decisión sana

Porque evita:

- sobreacoplar la foundation a un dominio equivocado
- rehacer auth/base de datos/errores cuando llegue el negocio real
- mezclar reglas técnicas con reglas empresariales

---

## 26. Qué está bien resuelto en esta base

La base ya resuelve bien:

- estructura modular
- configuración centralizada
- validación de entorno
- autenticación seria
- roles y permisos
- revocación de sesiones
- identidad reusable
- auditoría
- error handling unificado
- logging estructurado
- health
- transacciones compartidas
- contratos de paginación/query
- base de pruebas

En otras palabras: ya no es un simple scaffolding, sino una **foundation usable**.

---

## 27. Qué todavía no pretende resolver

Esta base todavía no intenta resolver todo lo que podría existir en producción enterprise final, por ejemplo:

- seeds completos de arranque
- e2e con DB real
- rate limiting y anti brute force
- estrategia CSRF completa del lado web
- OpenTelemetry full
- métricas avanzadas
- colas reales
- notificaciones
- archivos
- CI/CD y Docker final
- dominios de negocio reales

### Por qué eso está bien

Porque si se intentara resolver todo antes de tener un dominio real, la base caería en sobrearquitectura.

---

## 28. Cómo se debe extender en el futuro

Cuando se agregue un nuevo dominio real, la regla debería ser:

1. crear un nuevo módulo en `src/modules/{dominio}`
2. respetar capas:
   - `presentation`
   - `application`
   - `domain`
   - `infrastructure`
3. reutilizar contratos compartidos de plataforma cuando tenga sentido
4. usar transaction manager en casos multi-write
5. usar eventos internos si el side effect debe desacoplarse
6. no meter cosas del dominio en `common` si no son realmente transversales

---

## 29. Resumen final

Lo que se construyó aquí fue una **base backend seria, genérica y escalable**.

No se diseñó para resolver un único negocio puntual, sino para dejar listos los pilares más costosos de rehacer después:

- arquitectura
- seguridad
- identidad
- persistencia
- contratos de plataforma
- observabilidad
- transacciones
- testing

### La intención arquitectónica fue:

- empezar con una base fuerte
- mantener bajo acoplamiento
- permitir crecimiento ordenado
- preparar monorepo futuro si hace falta
- no depender de request scope
- dejar el terreno listo para `AsyncLocalStorage`
- no mezclar negocio con infraestructura

En pocas palabras:  
**este proyecto fue pensado como una plataforma backend reusable sobre la cual luego se puedan montar dominios reales sin tener que rediseñar el corazón técnico del sistema.**
