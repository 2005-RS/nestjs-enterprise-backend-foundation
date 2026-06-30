# Architectural Audit - 2026-06-29

## Scope

This audit reviewed the backend foundation as a large-system modular monolith with emphasis on:

- domain separation
- module coupling
- layer clarity
- auth design
- persistence model boundaries
- bootstrap and configuration coherence
- future scalability and monorepo readiness

## What Was Wrong

### 1. Auth side effects were living in the presentation layer

`AuthController` was directly responsible for writing audit logs and translating auth failures into audit reasons. That created two problems:

- presentation was doing more than HTTP orchestration
- auth was coupled to audit from the controller layer instead of through an internal application seam

This is a maintenance risk because every new auth use case would need controller-level observability code.

### 2. The global exception filter bypassed Nest dependency injection

The global filter was instantiated manually in bootstrap with `new GlobalHttpExceptionFilter()`.

That meant:

- the filter could not participate cleanly in provider-based architecture
- it could not depend on the shared structured logger
- bootstrap and error handling were following different wiring styles

### 3. Auth application wiring had a hidden runtime dependency risk

`AuthenticationService` depends on `UserRepository`, but the auth application module no longer imported the users infrastructure module explicitly.

That kind of provider visibility problem is easy to miss because TypeScript still compiles, but Nest can fail at runtime if provider exports are not explicit.

### 4. Authenticated user loading was too coupled and too chatty

`RepositoryAuthenticatedUserReader` assembled roles and permissions by orchestrating multiple repositories from other modules and doing repeated per-id lookups.

Problems:

- high infrastructure coupling across modules
- N+1-style query behavior for role and permission loading
- the auth read model was spread across too many provider dependencies

## What Was Corrected

### 1. Introduced an internal auth event seam

Auth now publishes internal application events through `AuthenticationEventPublisher`.

Implemented:

- auth event contracts in `src/modules/auth/application/events/`
- audit-backed publisher adapter in `src/modules/auth/infrastructure/events/`
- auth audit behavior moved out of `AuthController`

Result:

- controllers are back to HTTP concerns
- auth side effects are driven from the application layer
- audit integration is now an internal adapter, not controller glue

### 2. Moved the global exception filter under DI

The global filter is now registered through `APP_FILTER` in `AppModule`.

Result:

- consistent provider-based wiring
- the filter now uses the shared structured logger
- error logging and request tracing are coherent with the observability foundation

### 3. Fixed the auth application module dependency boundary

`AuthApplicationModule` now explicitly imports `UsersInfrastructureModule`.

Result:

- dependency visibility is explicit
- runtime provider resolution is safer
- the module contract is clearer for future extraction into libraries or packages

### 4. Reworked authenticated user loading as a local persistence projection

`RepositoryAuthenticatedUserReader` now loads users, roles, and permissions through direct TypeORM repositories with batched `IN` queries instead of per-item repository calls.

Result:

- fewer queries
- narrower auth infrastructure coupling
- better scalability for authenticated request processing

## Why The Final Architecture Is Better

- Side effects now follow an internal application seam, which is much closer to the intended modular monolith style.
- Cross-cutting error handling is integrated into Nest's provider system instead of being manually instantiated in bootstrap.
- Auth wiring is more honest about its dependencies, which reduces surprise runtime failures.
- The auth read path is more efficient and more localized, which is better for future load and easier to optimize further.
- The foundation is now closer to monorepo-ready boundaries because application and infrastructure contracts are more explicit.

## Rules To Keep The Architecture Healthy

1. Controllers should orchestrate HTTP only.
   If a behavior is a side effect of a use case, expose it through an application event or port, not controller code.

2. Cross-cutting components must live in DI.
   Filters, interceptors, loggers, and similar infrastructure should be provider-wired, not manually instantiated.

3. Make provider dependencies explicit at module boundaries.
   Do not rely on indirect nested imports for critical providers.

4. Keep application services dependent on abstractions, not persistence adapters.
   Repository implementations, token adapters, and audit adapters belong in infrastructure.

5. Use local read-model adapters for cross-aggregate projections when needed.
   If a module must compose data from several persistence tables, keep that orchestration localized and query-efficient.

6. Keep `common` truly cross-cutting.
   Shared request tracing, auth decorators/guards, HTTP error contracts, and structured logging belong there.
   Business-specific helpers do not.

7. Prefer internal events or ports for side effects.
   Audit, notifications, and integrations should hang off internal application seams so the core use case stays stable.

8. Preserve monorepo-ready seams.
   Root domain modules should remain clean facades, and shared infrastructure should stay isolated enough to move into future packages if needed.

## Remaining Guidance

The current foundation is now in a healthier state for the next phases, but the domain layers are still intentionally light because business rules have not been introduced yet.

As domain behavior grows:

- move richer business concepts into domain objects and policies
- keep CQRS selective
- keep write use cases transaction-aware
- resist pushing business logic into controllers, entities, or TypeORM repositories
