# Frontend architecture

Status: Milestones 1 (foundation) and 2 (authentication, profile). Learning features are not built yet.

- `src/app`: providers, router, route table
- `src/components`: `ui` (shadcn-style), `layout`, `feedback` (loading, empty, error), `common`
- `src/features/<name>`: API functions, components and types for one feature
- `src/services`: Axios client, error mapping, TanStack Query client

State: server data lives in TanStack Query; UI state stays in components. The theme is the only value
kept in browser storage.

shadcn/ui components here were written by hand (the registry was unreachable). `components.json` is set
up, so `npx shadcn@latest add <name>` should work on your machine.

## Run and test
Needs Node 22.22 or newer (React Router 8).

    cd frontend
    cp .env.example .env.local
    npm install
    npm run dev      # http://localhost:5173
    npm run build && npm run lint && npm test

## Authentication files (`src/features/auth`)
- `AuthProvider` owns the session; `AuthContext` exposes `useAuth`
- `authService` calls the API; `schemas` mirror the backend validation rules
- `guards`: `ProtectedRoute`, `GuestRoute`, `RequireRole`
- `LoginPage`, `RegisterPage`, `AuthShell`, `formErrors`

Tests: `src/test/auth.test.tsx` runs the real routes and Axios interceptors against a fake backend.
