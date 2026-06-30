# Phase 4 Authentication And Authorization Flow

## Login

- `POST /auth/login` validates the DTO, loads the user from the backend, verifies the password hash, checks that the user is active, loads roles and permissions from backend relationships, and issues:
  - a short-lived JWT access token
  - a long-lived refresh token stored only as a hash in the database
- Both tokens are written as `HttpOnly` cookies by the presentation layer.

## Access token validation

- The JWT strategy reads the access token from the configured cookie, validates a minimal payload (`sub`, `tv`, `type`), reloads the user from the backend, checks the current `tokenVersion`, and resolves roles and permissions from database tables.
- This prevents trusting authorization data sent by the frontend and keeps the structure ready for future permission-based rules.

## Refresh token rotation

- `POST /auth/refresh` reads the refresh token cookie, hashes the raw token, compares the hash against the database, and validates expiration, revocation state, and token-version consistency.
- When the token is valid, the old refresh token is revoked and replaced in a transaction with a new refresh token from the same family.
- If a revoked token is reused, the token family is revoked and the user `tokenVersion` is incremented to support session revocation.

## Users endpoint

- `GET /users/me` is protected by the auth guard and returns the current authenticated user profile with roles and permissions already resolved by backend logic.
