# Frontend API integration

`VITE_API_BASE_URL` (default http://localhost:8080). The backend allows http://localhost:5173 by CORS.

- All calls go through `services/api/client.ts`. Components use feature API functions with TanStack Query.
- The access token is held in memory only. Reloading the page will sign the user out.
- A 401 for the current token clears it and calls the session-expired handler (wired up in Milestone 2).
- A 403 is shown as an error; it does not sign the user out.
- Errors: `toApiError` reads `message` and `validationErrors` from the backend error body.
- Pagination: `{content, page, size, totalElements, totalPages}`.

In use now: `GET /api/health`.

## Backend contract notes for later milestones
- Login and register return `{accessToken, tokenType, expiresIn, user}`. There is no refresh token.
- Roles: STUDENT, ADMIN.
- The backend has no topic prerequisites and no recent-activity data, so neither will be shown.
- The weak-topic threshold is applied by the server (`/api/me/progress/weak`).
