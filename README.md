# NestJS Enterprise Backend Foundation

Enterprise-grade NestJS backend foundation built as a domain-oriented modular monolith.

This project provides a generic backend base for large systems without coupling the codebase to a business-specific domain too early. It focuses on maintainability, strict module boundaries, security, testability, and long-term scalability.

## Core Characteristics

- NestJS + TypeScript
- TypeORM + MySQL
- Domain-oriented modular monolith
- Layered modules: `presentation`, `application`, `domain`, `infrastructure`
- JWT authentication with HttpOnly cookies
- Refresh token rotation with revocation support
- RBAC prepared for roles and permissions growth
- Centralized typed configuration with fail-fast validation
- Migrations-first database workflow
- Soft delete support
- Structured logging and baseline observability seams
- Health checks and audit logging support
- Reusable pagination, filtering, sorting, and transaction primitives

## Current Platform Scope

This repository currently implements a generic identity and platform foundation:

- Authentication module
- Users module
- Roles module
- Permissions module
- Audit module
- Health module

It is intentionally generic so future business domains can be added on top of a stable application core.

## Architecture

The codebase is organized by domain first and layer second:

```text
src/
  bootstrap/
  common/
  config/
  infrastructure/
  modules/
    auth/
    users/
    roles/
    permissions/
    audit/
    health/
  test/
```

Each domain module follows the same internal structure:

```text
modules/<domain>/
  presentation/
  application/
  domain/
  infrastructure/
```

### Architectural Rules

- Business modules stay isolated by domain.
- Controllers remain thin and delegate use-case orchestration to the application layer.
- Domain and application logic do not depend on TypeORM or HTTP details.
- Infrastructure contains persistence, framework adapters, and external integration concerns.
- Common code is limited to true cross-cutting concerns.
- CQRS is used only where it adds practical value.
- The foundation is prepared to evolve into a monorepo later without major restructuring.

## Identity and Security Capabilities

- Access token + refresh token flow
- Refresh token rotation with hashed storage
- Token version support for session invalidation
- JWT strategy reading from HttpOnly cookies
- Role-based authorization guards
- Permission-based authorization seam for finer-grained growth
- Session revocation behavior aligned with user deactivation and soft deletion

## Data and Persistence Characteristics

- MySQL as the primary relational store
- TypeORM entities isolated to infrastructure
- UUID identifiers across persistence entities
- Explicit bridge entities for many-to-many relationships
- Indexed identity tables for scalable lookup patterns
- Soft delete support for identities where appropriate
- Migrations-first setup instead of relying on `synchronize: true`

## Observability and Operational Foundation

- Global exception filter with unified error shape
- Structured request logging
- Request tracing middleware
- Health endpoint with database connectivity check
- Audit logging hooks through application seams
- Request context abstraction prepared for future `AsyncLocalStorage`

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Create your environment file

Copy `.env.example` to `.env` and adjust the values for your local environment.

### 3. Run database migrations

```bash
npm run migration:run
```

### 4. Start the application

```bash
npm run start:dev
```

## Default Local Endpoints

- API base: `http://localhost:3000/api`
- Swagger UI: `http://localhost:3000/docs`
- Health check: `http://localhost:3000/api/health`

## Available Scripts

- `npm run build`
- `npm run test`
- `npm run start:dev`
- `npm run start:prod`
- `npm run migration:create`
- `npm run migration:generate`
- `npm run migration:run`
- `npm run migration:revert`
- `npm run migration:show`

## Environment Configuration

Configuration is centralized under `src/config/` and validated on startup.

Key configuration groups:

- `app.config.ts`
- `auth.config.ts`
- `database.config.ts`
- `cache.config.ts`
- `queue.config.ts`
- `env.validation.ts`

The application fails fast when required environment variables are missing or when unsafe combinations are detected.

## Documentation

- Documentation index: [docs/README.md](docs/README.md)
- Spanish guide: [docs/es/guia-completa-backend.md](docs/es/guia-completa-backend.md)
- English guide: [docs/en/complete-backend-foundation-guide.md](docs/en/complete-backend-foundation-guide.md)

## Repository Positioning

This is not a finished business product. It is a reusable backend platform foundation meant to accelerate future domain modules while preserving architectural discipline from day one.

## Suggested Repository Name

If you want a clear public-facing name, a strong option is:

`nestjs-enterprise-backend-foundation`
