# Phase 5 Observability Foundation

## What was added

- Request tracing middleware now guarantees `x-request-id` and `x-correlation-id` for every HTTP request before controllers run.
- A global HTTP logging interceptor emits structured request-completion logs with request identifiers, path, status code, latency, client metadata, and authenticated actor ID when available.
- The `health` module is now a real operational module with an application service and a TypeORM-backed database health indicator.
- The `audit` module now has an application service, repository abstraction, and TypeORM persistence implementation.
- Authentication endpoints now emit baseline audit events for successful and failed login and refresh attempts.

## Structural decisions

- Request tracing is implemented as middleware, not inside controllers or guards, because tracing must exist before downstream layers execute.
- HTTP request logging is implemented as a global interceptor, which keeps request tracing cross-cutting and avoids duplicating log code in controllers.
- Audit persistence is kept outside core auth use-case logic. Auth controllers call the audit application service with best-effort semantics so observability failures do not break authentication.
- The health module depends on an application-level `DatabaseHealthIndicator` abstraction so the operational check is not coupled directly to TypeORM in the presentation layer.

## Weak decisions corrected

- The previous foundation read request IDs in error handling but never generated them. That gap is now closed centrally.
- Audit was only an entity and a bare infrastructure module. It is now an injectable application capability ready to support more domains.
- Health was only folder scaffolding. It now exposes a real `/health` endpoint with database connectivity status, which is a better base for future orchestration and monitoring.

## Future-ready direction

- The request tracing middleware gives the project a clean seam for introducing `AsyncLocalStorage` later without changing controller signatures.
- The structured logger keeps log fields machine-readable, which is a better starting point for log shipping, dashboards, and distributed tracing.
- The health indicator abstraction can later expand to cache, queue, and external dependency checks without leaking infrastructure details into controllers.
