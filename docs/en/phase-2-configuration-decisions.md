# Phase 2 Configuration Decisions

## Bootstrap decisions

- `ConfigModule` remains global because bootstrap, auth, database, and future infrastructure all need the same source of truth without repeated imports.
- Bootstrap now reads host, port, Swagger, and CORS from centralized config instead of hardcoded fallbacks. This prevents drift between environments and keeps startup behavior predictable.
- CORS is driven by config with explicit origins and credentials support, which is safer for the future HttpOnly-cookie authentication flow than permissive wildcard settings.
- Swagger can be enabled or disabled through config, which is better for larger projects where local, staging, and production exposure often differ.

## Configuration decisions

- Configuration is now split into namespaced files: `app`, `auth`, `database`, `cache`, and `queue`. This keeps growth manageable as the system gains more infrastructure.
- `env.validation.ts` fails fast for required database and JWT variables, so broken deployments are rejected at startup instead of failing later at runtime.
- Cache and queue namespaces are prepared now but disabled by default. That gives the project a clean expansion path without forcing Redis or job-processing runtime coupling in this phase.
- Validation includes a few cross-field safety rules such as blocking `credentials: true` with wildcard CORS and requiring secure cookies when `SameSite=None`.

