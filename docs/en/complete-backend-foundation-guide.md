# Complete Backend Foundation Guide

## 1. What this project is

This project is a **professional backend foundation** built with NestJS to serve as the base of a large system, while **remaining generic for now and not tied to a business-specific domain yet**.

The core idea was not to build a quick API for a single use case.  
The goal was to build a base that allows the system to:

- add real business domains later
- grow without reworking the architecture
- keep responsibilities clearly separated
- maintain security, maintainability, and testability from the start
- avoid rewriting the foundation when the project begins to scale

So the current result should not be read as a final business application. It should be understood as a **backend platform foundation** that future domain modules can sit on top of.

---

## 2. Architectural objective

The architecture chosen for this backend is:

- **Domain-Oriented Modular Monolith**
- organization **by domain first** and **by layer second**
- modules split into:
  - `presentation`
  - `application`
  - `domain`
  - `infrastructure`

### Why it was designed this way

This was chosen to avoid the classic structure seen in many small or medium NestJS projects:

- `controllers/`
- `services/`
- `entities/`
- `dto/`

all grouped globally by technical type.

That style can work early on, but as a system grows:

- coupling increases
- business boundaries get blurry
- finding logic becomes harder
- breaking unrelated areas becomes easier
- preparing the codebase for monorepo evolution becomes harder

With domain-oriented modularity:

- each module encapsulates a capability
- boundaries are clearer
- the system grows around real business capabilities
- future extraction or monorepo evolution becomes easier

---

## 3. Technical stack

The backend was built using:

- `NestJS`
- `TypeScript`
- `TypeORM`
- `MySQL`
- `class-validator`
- `class-transformer`
- `@nestjs/config`
- `Swagger / OpenAPI`
- `Passport JWT`
- JWT with `HttpOnly` cookies
- refresh token rotation
- RBAC with roles and permissions
- migrations
- soft delete
- baseline structured logging
- an observability-ready foundation

### Why this stack

- **NestJS** provides strong structure for modularity, DI, guards, interceptors, and professional bootstrap behavior.
- **TypeScript** allows strong contracts and helps reduce integration mistakes across layers.
- **TypeORM** fits relational identity, migrations, entity modeling, and explicit transactions with MySQL.
- **MySQL** is a solid relational foundation for identity, auditability, permissions, and consistency.
- **class-validator** and **class-transformer** help ensure that controllers only accept valid data.
- **Swagger** keeps the API ready for documentation and professional consumption.
- **Passport JWT** provides a standard, maintainable authentication integration in NestJS.

---

## 4. Project structure

The main functional structure of the project is:

- `src/main.ts`
- `src/app.module.ts`
- `src/bootstrap/`
- `src/config/`
- `src/common/`
- `src/infrastructure/`
- `src/modules/`
- `test/`
- `docs/`

### Meaning of each folder

#### `src/main.ts`

This is the Node process entry point. Its responsibility is intentionally small:

- call the bootstrap function
- catch startup errors
- log startup failure if the application cannot boot

It was kept small on purpose so that startup logic lives in `bootstrap/`.

#### `src/bootstrap/`

This is where the real Nest application initialization lives:

- app creation
- logger
- CORS
- cookies
- global validation
- Swagger
- server startup

### Why it was separated

Because bootstrap code tends to grow over time, and `main.ts` should stay minimal and easy to reason about.

#### `src/config/`

This folder contains centralized configuration:

- `app.config.ts`
- `auth.config.ts`
- `database.config.ts`
- `cache.config.ts`
- `queue.config.ts`
- `env.validation.ts`

### Why it was designed this way

Because a large backend should not read `process.env` from arbitrary services.  
Configuration should be:

- typed
- centralized
- validated
- fail-fast

#### `src/common/`

This folder only contains **truly cross-cutting primitives**:

- auth cross-cutting pieces
- shared application contracts
- global HTTP concerns
- HTTP helpers
- observability

### Why `common` was kept limited

Because `common` easily turns into a global dumping ground.  
In this project it was intentionally reserved only for things that genuinely belong across multiple modules.

#### `src/infrastructure/`

This folder contains shared technical infrastructure, mainly:

- TypeORM integration
- datasource configuration
- base persistence entities
- shared transaction support
- migrations

#### `src/modules/`

This is where the current domain modules live:

- `auth`
- `users`
- `roles`
- `permissions`
- `audit`
- `health`

Each module is split internally by layer.

#### `test/`

This folder contains automated tests:

- filters
- observability
- audit
- health
- identity services
- controllers
- guards
- pagination contracts

#### `docs/`

This folder stores technical documents created through the implementation phases, explaining important architecture decisions.

---

## 5. Internal module architecture

Each module follows this idea:

- `presentation`: HTTP, controllers, DTOs, Swagger, validation
- `application`: use cases, services, orchestration, contracts
- `domain`: pure domain concepts, enums, business rules
- `infrastructure`: TypeORM, persistence, strategies, technical adapters

### Why this separation matters

#### `presentation`

This layer must not own business logic.  
It should only translate HTTP concerns into application input and map output back to HTTP.

#### `application`

This is where use-case logic lives.  
It decides:

- which repositories to call
- which business rules to enforce
- when to publish events
- when to open a transaction

#### `domain`

This is reserved for the pure model.  
At the current stage, because the platform is still generic, this layer is intentionally light.

#### `infrastructure`

This layer contains technology-specific details:

- TypeORM
- MySQL
- Passport
- JWT
- persistence-specific behavior

This prevents business logic from becoming mixed with framework or database mechanics.

---

## 6. Implementation phases already completed

The backend was built through phases, and each phase solved a specific part of the foundation.

### Phase 1

Created the professional project structure:

- module scaffolding
- internal layers
- `.module.ts` wiring
- domain-first separation

### Phase 2

Implemented centralized configuration:

- typed config factories
- global `ConfigModule`
- strict environment validation
- fail-fast startup

### Phase 3

Built the persistence foundation for identity:

- `users`
- `roles`
- `permissions`
- `user_roles`
- `role_permissions`
- `refresh_tokens`
- `audit_logs`

with:

- UUID ids
- indexes
- explicit relations
- timestamps
- soft delete where appropriate
- migrations

### Phase 4

Built the security core:

- `JwtStrategy`
- `AuthGuard`
- `RolesGuard`
- `@Roles`
- `@CurrentUser`
- login
- refresh token rotation
- `HttpOnly` cookies
- session revocation with `tokenVersion`

### Phase 5

Hardened the base:

- global exception filter
- unified error format
- structured logging
- health check
- baseline audit support
- initial tests

### Phase 6

Turned the identity layer into a real identity core:

- create user
- get user
- list users
- activate/deactivate user
- soft delete
- assign/remove user roles
- assign/remove role permissions

### Phase 7

Strengthened reusable platform capabilities:

- reusable pagination contracts
- base filtering and sorting contracts
- consistent paginated responses
- shared transaction manager
- permission-based authorization support
- request context seam
- stronger audit/observability integration
- shared testing conventions

---

## 7. Configuration and bootstrap

### `app.module.ts`

This is the main system assembler.

It imports:

- `ConfigModule`
- `ObservabilityCommonModule`
- `DatabaseModule`
- all current domain modules

It also registers:

- `GlobalHttpExceptionFilter`
- `RequestTracingMiddleware`

### Why it works this way

Because `AppModule` should assemble the system, not hold business logic.

### `bootstrap/app-bootstrap.ts`

This file configures:

- structured logger
- `globalPrefix`
- CORS
- cookies
- global validation pipe
- Swagger
- shutdown hooks

### Important decisions

- `ValidationPipe` with `whitelist`, `transform`, `forbidNonWhitelisted`
  - blocks unexpected properties
  - transforms useful primitive types
  - hardens input handling
- `cookie-parser`
  - required for JWT in cookies
- `bufferLogs` with the structured logger
  - gives startup logging more control and consistency

---

## 8. Environment validation

`src/config/env.validation.ts` validates:

- app settings
- CORS
- Swagger
- DB
- JWT
- cookies
- cache
- queue

### Why it is strict

Because configuration errors are a major source of production failures:

- missing secrets
- wrong ports
- unsafe CORS
- broken cookie policies
- incomplete DB setup

So this project deliberately:

- converts values
- validates ranges
- enforces minimum correctness
- fails before startup if the environment is invalid

It also includes coherence checks, for example:

- rejecting `CORS_ALLOWED_ORIGINS='*'` when `credentials=true`
- requiring `COOKIE_SECURE=true` when `SameSite=None`

Those checks help prevent insecure deployments.

---

## 9. Database and persistence

The backend uses MySQL through TypeORM.

### Persistence principles used

- `synchronize: false`
- migrations instead of schema sync
- UUID ids
- explicit indexes
- soft delete where meaningful
- shared base entities

### Base entities

Under `src/infrastructure/database/entities/` there are:

- `BasePersistenceEntity`
- `SoftDeletablePersistenceEntity`

### Why they exist

Many tables share:

- `id`
- `createdAt`
- `updatedAt`
- optionally `deletedAt`

Extracting those fields reduces duplication and keeps persistence behavior consistent.

### Current main data model

#### `users`

Stores:

- email
- password hash
- status
- tokenVersion
- timestamps
- soft delete

#### `roles`

Stores:

- code
- name
- description

#### `permissions`

Stores:

- code
- name
- description

#### `user_roles`

Explicit bridge table between users and roles.

#### `role_permissions`

Explicit bridge table between roles and permissions.

#### `refresh_tokens`

Stores:

- token hash
- token family
- expiration
- usage tracking
- revocation tracking
- IP and user-agent metadata

#### `audit_logs`

Stores internal traceability:

- actor
- event
- resource
- outcome
- requestId
- correlationId
- metadata
- occurredAt

### Why explicit bridge tables were used

Because serious systems usually need better control over:

- indexes
- timestamps
- future extension
- traceability

than an implicit many-to-many table usually provides.

---

## 10. Auth module

The `auth` module is the authentication core.

### What it does

- login
- refresh
- access token issuance
- refresh token issuance
- hashed refresh token storage
- refresh token rotation
- reuse detection
- revocation through `tokenVersion`

### Login flow

1. email and password arrive
2. the user is loaded with `passwordHash`
3. the password is verified
4. the user must be active
5. an access token is issued
6. a refresh token is issued
7. the hashed refresh token is stored in the database
8. `HttpOnly` cookies are written

### Refresh flow

1. the refresh cookie is read
2. token structure and signature are validated
3. the raw token is hashed and compared against the database
4. the user state is validated
5. `tokenVersion` is checked
6. reuse or revocation conditions are checked
7. a new refresh token is rotated in
8. a new authenticated session is returned

### Why it was designed this way

Because the project intentionally avoided insecure patterns such as:

- storing refresh tokens in plaintext
- trusting the frontend for auth state
- having no session revocation model
- ignoring replay/reuse risks

The chosen combination:

- short-lived access token
- long-lived refresh token
- hashed refresh token persistence
- rotation
- `tokenVersion`

creates a much more serious authentication base.

---

## 11. JWT strategy

`JwtStrategy` was configured to read the token from **HttpOnly cookies**.

### What it validates

- signature
- issuer
- audience
- expiration
- existing user
- active user status
- `tokenVersion` consistency

### Why this matters

Even if a JWT is cryptographically valid, it still must be rejected when:

- the user no longer exists
- the user is inactive
- the session has been revoked

That is why the strategy does not trust the token alone. It reloads backend state before accepting the identity.

---

## 12. Authorization: roles and permissions

Authorization was built in two layers.

### Layer 1: Roles

Through:

- `@Roles`
- `RolesGuard`

This is used for coarse-grained platform rules, such as:

- `platform-admin`

### Layer 2: Permissions

Through:

- `@Permissions`
- `@PermissionMatch`
- `PermissionsGuard`

This prepares the system for future fine-grained capability control.

### Why it was designed this way

Roles only can become too coarse as the system grows.  
Permissions only can be unnecessarily heavy if introduced too early.

So the foundation now supports both:

- roles for broad administration rules
- permissions for future capability-level policies

---

## 13. Users module

The `users` module became a real identity-management core, not just an entity definition.

### Implemented use cases

- create user
- get user by id
- list users
- activate user
- deactivate user
- soft delete user

### Business rules enforced

- no duplicate email
- inactive or soft-deleted users must not be treated as active identities
- deactivation and soft delete must affect access
- administrative endpoints require platform-level authorization

### Why it was designed this way

Because identity is a cross-cutting foundation of the system.  
Users should not be treated as a trivial CRUD table; they need lifecycle rules, access implications, and revocation behavior.

---

## 14. Roles and permissions modules

These modules model the RBAC foundation.

### Users ↔ Roles

Implemented:

- assign role to user
- remove role from user
- list roles for a user

### Roles ↔ Permissions

Implemented:

- assign permission to role
- remove permission from role
- list permissions for a role

### Rules enforced

- no duplicate assignments
- no operations on missing resources

### Why

Because RBAC must remain predictable and auditable.  
Duplicate assignments and ambiguous permission topology create operational confusion and complicate maintenance.

---

## 15. Audit module

The `audit` module captures important internal system events.

### What it records

- successful login
- failed login
- successful refresh
- failed refresh
- user creation
- user activation/deactivation
- user soft delete
- role assignment/removal
- permission assignment/removal

### How it is triggered

Not from controllers, but through **internal application event publishers** connected from application to infrastructure.

### Why this design matters

If controllers wrote audit records directly:

- coupling would increase
- HTTP logic would become polluted
- use cases would be harder to reuse outside controllers

With publishers:

- application expresses that something happened
- infrastructure decides how it is persisted

That is a much cleaner separation.

---

## 16. Health module

This module exposes a simple but useful health endpoint.

### What it does

- checks database connectivity
- returns a general status
- includes a timestamp

### Why it was included

Because even a generic foundation should expose minimal operational readiness and troubleshooting support.

---

## 17. Global error handling

`GlobalHttpExceptionFilter` unifies the API error format.

### What it handles

- regular HTTP exceptions
- validation errors
- common database errors
- unexpected internal failures

### What it avoids

- leaking SQL internals
- exposing unsafe implementation details
- inconsistent controller-level error shapes

### Response shape

The unified response includes:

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

### Why this was designed this way

Because a large API needs:

- consistency
- traceability
- safety

and should never leak low-level internals to clients.

---

## 18. Observability and logging

The baseline observability layer lives under `common/observability`.

### Main pieces

- `StructuredLoggerService`
- `HttpLoggingInterceptor`
- `RequestTracingMiddleware`
- request metadata helpers
- `RequestContextAccessor` seam

### What the tracing middleware does

It generates or propagates:

- `requestId`
- `correlationId`

and makes them available for:

- HTTP responses
- logs
- audit records

### What the HTTP interceptor does

It logs:

- method
- path
- statusCode
- duration
- IP
- user agent
- actor user id

### Why it was designed this way

Because a serious backend should not postpone traceability until operational problems appear.

This foundation is already prepared to:

- correlate requests
- trace failures
- enrich structured logs
- evolve toward OpenTelemetry later

---

## 19. Request context prepared for AsyncLocalStorage

In phase 7 the project introduced a context seam:

- `RequestContextAccessor`

and a neutral implementation:

- `NoopRequestContextAccessor`

### Why request-scoped providers were avoided

Because request-scoped providers in Nest often introduce:

- more runtime overhead
- more DI complexity
- broader propagation cost

The foundation is now prepared for a future `AsyncLocalStorage`-backed implementation without forcing business services to change.

That is an important long-term design choice.

---

## 20. Shared transaction manager

Phase 7 added:

- `ApplicationTransactionManager`
- `TypeOrmApplicationTransactionManager`

### What problem it solves

Earlier multi-write behavior could be handled with narrow, one-off seams.  
Now there is a reusable platform-level transaction boundary.

### Real example

In users:

- deactivate user
- change status
- increment `tokenVersion`
- revoke active refresh tokens

all must happen atomically.

### Why it was designed this way

Because the application layer should orchestrate use cases, while transaction mechanics should remain an infrastructure detail.

That balance is exactly what the design is aiming for.

---

## 21. Reusable platform contracts

Shared contracts were added so future modules do not reinvent the same platform patterns:

- offset pagination
- pagination metadata
- sorting
- base filtering
- consistent paginated responses

### Why

If each domain invents its own list contract:

- the backend becomes inconsistent
- clients must adapt to too many response variants
- tests and documentation become harder to maintain

The goal here was to define a reusable, predictable platform baseline.

---

## 22. Actor/request context without coupling business logic to Express

A shared helper was added:

- `createActorRequestContext`

### What it does

It translates HTTP request data into a simple object containing:

- actorUserId
- requestId
- correlationId
- IP
- userAgent

### Why

Because the application layer should not depend on Express `Request`.

This keeps the design clean:

- presentation adapts transport
- application receives a stable contract

That greatly improves maintainability.

---

## 23. Repositories and persistence boundaries

Repositories are defined as **abstractions** in `application`, while their implementations live in `infrastructure`.

### Why

Because the application layer should depend on contracts, not directly on TypeORM.

This:

- lowers coupling
- improves testability
- protects use-case logic from technical persistence details

Several repositories were also adapted in phase 7 to optionally accept transaction context for multi-write orchestration.

---

## 24. Testing

The foundation already contains useful automated tests.

### What is covered

- global exception filter
- HTTP logging interceptor
- audit behavior
- health check behavior
- permission guard behavior
- pagination contract behavior
- users application services
- roles application services
- users and roles controllers

### Shared testing conventions

Under `test/support/` there are shared fixtures for:

- actor/request context
- fake authenticated users
- fake transaction manager

### Why this matters

Because a foundation without tests only looks solid.  
Tests help prove:

- identity rules
- error format behavior
- guard logic
- pagination consistency
- transaction-oriented application behavior

---

## 25. Why no business-specific domain was introduced yet

This was intentional.

The project intentionally avoided hardcoding concepts like:

- restaurant
- orders
- inventory
- sales
- reservations

because doing so would bias the platform too early.

The first priority was to build:

- identity
- security
- serious persistence
- observability
- shared platform conventions

and only then allow real domain modules to be added on top.

### Why this is healthy

Because it avoids:

- overcoupling the foundation to the wrong business assumption
- rewriting auth/database/error handling once the real domain appears
- mixing technical platform rules with business rules too early

---

## 26. What is already well solved in this foundation

This base already solves well:

- modular structure
- centralized configuration
- environment validation
- serious authentication
- roles and permissions
- session revocation
- reusable identity core
- auditing
- unified error handling
- structured logging
- health endpoint
- shared transaction support
- pagination/query contracts
- a meaningful test baseline

In other words, it is no longer just scaffolding. It is a **usable backend foundation**.

---

## 27. What it does not try to solve yet

This foundation still does not aim to solve every final production concern, for example:

- full bootstrap seeds
- end-to-end testing with a real database
- rate limiting and brute-force protection
- complete CSRF strategy for cookie-based browser clients
- full OpenTelemetry integration
- advanced metrics
- real queues
- notifications
- files
- final CI/CD and containerization
- actual business domain modules

### Why that is acceptable

Because trying to solve everything before the first real business domain exists usually leads to overarchitecture.

---

## 28. How future modules should extend this foundation

When a new real domain is added, the rule should be:

1. create a new module under `src/modules/{domain}`
2. keep the internal layers:
   - `presentation`
   - `application`
   - `domain`
   - `infrastructure`
3. reuse platform contracts where they truly fit
4. use the shared transaction manager for multi-write use cases
5. use internal events when side effects should be decoupled
6. do not put domain-specific logic into `common` unless it is truly cross-cutting

---

## 29. Final summary

What was built here is a **serious, generic, scalable backend foundation**.

It was not designed to solve one narrow business case, but to lock down the technical pillars that are expensive to rebuild later:

- architecture
- security
- identity
- persistence
- platform contracts
- observability
- transactions
- testing

### The architectural intention was:

- start with a strong base
- keep coupling low
- allow disciplined growth
- stay ready for future monorepo evolution
- avoid request-scoped default design
- keep the door open for `AsyncLocalStorage`
- avoid mixing business rules with infrastructure details

In short:  
**this project was designed as a reusable backend platform foundation on top of which real business domains can be added later without redesigning the technical core of the system.**
