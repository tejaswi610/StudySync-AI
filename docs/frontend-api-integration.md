# Frontend API integration

`VITE_API_BASE_URL` (default http://localhost:8080). The backend allows http://localhost:5173 by CORS.

- All calls go through `services/api/client.ts`. Components use feature API functions with TanStack Query.
- The access token is held in memory only. Reloading the page will sign the user out.
- A 401 for the current token clears it and calls the session-expired handler (it signs the user out).
- A 403 is shown as an error; it does not sign the user out.
- Errors: `toApiError` reads `message` and `validationErrors` from the backend error body.
- Pagination: `{content, page, size, totalElements, totalPages}`.

In use now: `GET /api/health`, `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`,
`GET` and `PATCH /api/users/me`.

## Authentication flow
1. Login or register returns a token, its lifetime and the user.
2. The token is held in memory; a timer signs out when `expiresIn` passes, as does any 401.
3. The current user comes from `/api/auth/me` (TanStack Query key `auth, me`). A 403 makes it reload.
4. Logout forgets the token and clears cached data. The backend has no logout or revocation, so a
   copied token stays valid until it expires.
5. A page reload starts signed out. After logging in again you return to the page you asked for.

## Backend contract notes for later milestones
- Login and register return `{accessToken, tokenType, expiresIn, user}`. There is no refresh token.
- Roles: STUDENT, ADMIN.
- The backend has no topic prerequisites and no recent-activity data, so neither will be shown.
- The weak-topic threshold is applied by the server (`/api/me/progress/weak`).
