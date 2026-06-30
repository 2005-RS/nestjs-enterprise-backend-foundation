# Phase 3 Support Entities Design

## Refresh tokens

The `refresh_tokens` table is attached to `users` through `user_id` and stores only a hashed token value in `token_hash`, never the raw token. Each record also keeps:

- `family_id` to track a rotation chain
- `replaced_by_token_id` to trace token replacement during rotation
- `expires_at`, `last_used_at`, and `revoked_at` for lifecycle auditing
- IP and user-agent fields for security investigations
- `revoked_reason` for operational traceability

This design fits a large project because refresh-token rotation becomes queryable, revocation history is preserved, and incident response has enough context without coupling auth logic to controller code.

## Audit logs

The `audit_logs` table is designed as an append-focused trace record with:

- nullable `actor_user_id` for both user-driven and system-generated events
- `event_name`, `resource_type`, `resource_id`, and `outcome` for business traceability
- `request_id` and `correlation_id` for cross-request debugging and future observability
- IP, user-agent, and JSON `metadata` for operational context
- `occurred_at` plus creation timestamps for durable audit history

This fits a large project because it supports security review, troubleshooting, compliance reporting, and later integration with structured logging or distributed tracing without redesigning the schema.
