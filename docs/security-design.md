# Security design

## Authentication
Register or login returns a signed HS256 JWT (issuer `studysync`, subject = user ID, default 1 hour).
Send it as `Authorization: Bearer <token>`. The filter verifies it, then loads the user and role
from the database on every request, so role changes and deleted accounts apply at once.
Passwords are BCrypt hashes (8 to 72 bytes). Login failures give one generic message.

## Authorization
- Public: register, login, GET /api/health.
- ADMIN: all writes under /api/branches, /api/subjects, /api/topics (URL rules plus @PreAuthorize).
- Everything else: any authenticated user, always scoped to their own ID from the security context.
- No request accepts a user ID. Role cannot be set through any API.
- Another user's note, plan or task returns 404, so IDs cannot be probed.
- Progress on a subject you have not selected returns 403.

## CSRF and CORS
Sessions are stateless and no cookie authenticates anyone, so CSRF protection is disabled.
CORS allows only CORS_ALLOWED_ORIGINS. In React, prefer keeping the token in memory.

## Not in Release 1
Login rate limiting, refresh tokens, token revocation, email verification. Add rate limiting
before exposing this publicly.
