# NestJS Enterprise Backend Foundation

Enterprise-grade NestJS backend foundation designed as a domain-oriented modular monolith.

This repository provides a reusable application core for large systems that require strong architectural boundaries, secure identity primitives, and long-term maintainability. It is intentionally business-agnostic so future domain modules can be introduced without reworking the platform layer.

## Overview

- NestJS + TypeScript
- TypeORM + MySQL
- Domain-first modular monolith
- Layered modules: `presentation`, `application`, `domain`, `infrastructure`
- JWT authentication with HttpOnly cookies
- Refresh token rotation and session revocation support
- RBAC with roles and permissions
- Centralized typed configuration with fail-fast validation
- Migrations-first persistence workflow
- Soft delete support
- Structured logging, health checks, and audit logging seams
- Reusable pagination, filtering, sorting, and transaction primitives

## Implemented Foundation Scope

The current platform baseline includes:

- Authentication
- Users
- Roles
- Permissions
- Audit
- Health

These modules establish the identity and platform core while preserving clear extension points for future business domains.

## Architectural Approach

The codebase is organized by domain first and layer second.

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

Each domain module follows the same internal layering model:

```text
modules/<domain>/
  presentation/
  application/
  domain/
  infrastructure/
```

### Design Principles

- Domain boundaries take precedence over technical grouping.
- Controllers remain thin and delegate orchestration to the application layer.
- Domain and application code do not depend on HTTP or ORM details.
- Infrastructure contains persistence, framework integration, and external adapters.
- Cross-cutting utilities stay in `common` only when they are truly shared.
- CQRS is applied selectively, not by default.
- The structure is prepared for future monorepo evolution without forcing early distribution complexity.

## Identity and Security

- Access token and refresh token flow
- Refresh token rotation with hashed persistence
- Token version support for global session invalidation
- Cookie-based JWT strategy
- Role-based authorization guards
- Permission-based authorization seam for future growth
- Session invalidation aligned with user deactivation and soft deletion

## Persistence and Data Modeling

- MySQL as the primary relational store
- TypeORM entities isolated to infrastructure
- UUID identifiers across persistence entities
- Explicit bridge entities for many-to-many relationships
- Indexed lookup paths for identity and access control flows
- Soft delete support where lifecycle recovery and traceability matter
- Migrations-first database management instead of relying on `synchronize: true`

## Observability and Operational Readiness

- Global exception filter with a unified error response
- Structured HTTP request logging
- Request tracing middleware
- Health endpoint with database connectivity checks
- Audit logging through application seams
- Request context abstraction prepared for future `AsyncLocalStorage` adoption

## Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a local `.env` file from `.env.example` and adjust the values for your environment.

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

## Configuration

Configuration is centralized under `src/config/` and validated during application bootstrap.

Configuration groups:

- `app.config.ts`
- `auth.config.ts`
- `database.config.ts`
- `cache.config.ts`
- `queue.config.ts`
- `env.validation.ts`

The application fails fast when required variables are missing or when unsafe configuration combinations are detected.

## Documentation

- Index: [docs/README.md](docs/README.md)
- Spanish guide: [docs/es/guia-completa-backend.md](docs/es/guia-completa-backend.md)
- English guide: [docs/en/complete-backend-foundation-guide.md](docs/en/complete-backend-foundation-guide.md)

## Project Scope

This repository is a backend foundation, not a finished business product. Its purpose is to provide a stable architectural baseline for future domain modules while preserving consistency, security, and maintainability from the start.
