# Phase 7 Platform Conventions

## What this phase added

- Reusable pagination, sorting, and filtering contracts were introduced in `src/common/application/contracts`.
- A reusable application transaction boundary was introduced through `ApplicationTransactionManager`, with a TypeORM-backed implementation in `src/infrastructure/database/transactions`.
- Permission-based authorization support was added alongside the existing role-based support.
- A request-context accessor seam was introduced so future AsyncLocalStorage adoption can enrich logs and audit records without changing business services.
- Shared testing fixtures were added under `test/support` for request context and transaction-oriented application tests.

## Transaction strategy

- Use cases remain in the application layer.
- Transaction mechanics stay in infrastructure through the TypeORM transaction manager implementation.
- Repositories may optionally receive an application transaction context when a use case needs atomic multi-write orchestration.
- Multi-write identity flows now use the shared transaction manager instead of a one-off transactional repository seam.

## Query and pagination conventions

- Future list use cases should expose explicit query DTOs per module.
- Shared contracts from `src/common/application/contracts` should be reused for page metadata, sorting rules, and base filtering primitives.
- Repository list methods should keep deterministic ordering by adding stable tie-breakers such as `id`.
- Paginated HTTP responses should expose `items` plus a shared `meta` shape with navigation flags.

## Authorization conventions

- Keep `AuthGuard` as the authentication gate.
- Use `RolesGuard` for coarse-grained platform administration rules.
- Use `PermissionsGuard` when a route or future domain capability needs finer-grained authorization.
- Prefer adding permissions to domain capabilities instead of exploding the number of roles.

## Request context and observability conventions

- Business services must not depend on Express request objects.
- Controllers should translate transport data into actor/request context objects through shared helpers.
- Shared logging and audit services may consume the request-context accessor seam so a future AsyncLocalStorage implementation can provide contextual metadata transparently.

## Extension rules for future domain modules

- Keep new modules domain-first and layer-second.
- Put shared primitives in `common` only when they are truly cross-cutting.
- Avoid cyclic module imports; prefer abstractions in the application layer and implementations in infrastructure.
- If a new use case performs more than one write, orchestrate it in application and execute it through the shared transaction manager.
- If a side effect is not part of the core write model, publish an internal application event through a module-specific publisher abstraction and keep the side-effect adapter outside the controller.
