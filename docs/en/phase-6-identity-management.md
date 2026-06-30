# Phase 6 Identity Management

## What was added

- Generic user management use cases now exist in the `users` module for create, read by id, paginated list, activate, deactivate, and soft delete.
- Generic relationship management now exists for user-role assignments and role-permission assignments.
- Mutating identity operations emit internal application events that are persisted as audit logs through dedicated infrastructure publishers.
- Identity management endpoints are protected with baseline RBAC so they are not exposed to every authenticated user by default.

## Architectural decisions

- Controllers stay thin and only translate HTTP input, authenticated actor context, and DTO output.
- Sensitive identity administration routes require the generic `platform-admin` role while `/users/me` remains available to any authenticated active identity.
- Application services own identity rules such as duplicate email prevention, duplicate assignment rejection, and session invalidation triggers.
- User deactivation and soft delete use a transactional infrastructure seam so status changes and refresh-token revocation happen atomically.
- Session revocation stays aligned with the existing auth foundation through `tokenVersion` increments plus refresh-token family revocation data.
- Cross-module access remains based on repository abstractions instead of direct entity usage across module boundaries.

## Identity rules enforced

- User emails must be unique, including against soft-deleted records.
- Duplicate role assignments for the same user are rejected.
- Duplicate permission assignments for the same role are rejected.
- Soft-deleted users are no longer reachable through the standard identity repositories.
- Inactive identities are deactivated consistently by revoking active sessions and incrementing `tokenVersion`.
