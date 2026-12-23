# API

Base URL http://localhost:8080. All routes need a bearer token unless marked public.
Paged lists take `page` (from 0) and `size` (max 100) and return
`{content, page, size, totalElements, totalPages}`.

| Area | Endpoints |
|---|---|
| Health | GET /api/health (public) |
| Auth | POST /api/auth/register, /login (public); GET /api/auth/me |
| Users | GET, PATCH /api/users/me |
| Branches | GET, POST /api/branches; GET, PUT, DELETE /api/branches/{id} |
| Subjects | GET (paged), POST /api/subjects; GET, PUT, DELETE /api/subjects/{id}; GET /api/branches/{branchId}/subjects |
| Topics | GET, POST /api/subjects/{subjectId}/topics; PUT /api/subjects/{subjectId}/topics/order; GET, PUT, DELETE /api/topics/{id} |
| My subjects | GET /api/me/subjects; POST, DELETE /api/me/subjects/{subjectId} |
| Progress | GET /api/me/progress (paged), /weak, /revision, /summary, /{topicId}; PUT /{topicId}; PATCH /{topicId}/complete |
| Notes | GET (paged), POST /api/notes; GET, PUT, DELETE /api/notes/{id}; GET /api/notes/search?keyword= (paged); GET /api/topics/{topicId}/notes (paged) |
| Plans | GET, POST /api/study-plans; GET, PUT, DELETE /api/study-plans/{id}; PATCH /{id}/status; GET, POST /{planId}/tasks |
| Tasks | GET, PUT, DELETE /api/tasks/{id}; PATCH /{id}/status; GET /api/tasks/today, /upcoming, /overdue |
| Dashboard | GET /api/dashboard |

Writes to branches, subjects and topics are ADMIN only.
Status codes: 200, 201, 204, 400, 401, 403, 404, 409.

## Examples
Register request and response:

    {"fullName":"Teju","email":"you@example.com","password":"change-me-123"}
    {"accessToken":"...","tokenType":"Bearer","expiresIn":3600,
     "user":{"id":"...","fullName":"Teju","email":"you@example.com","role":"STUDENT","createdAt":"..."}}

Progress update (PUT replaces nextReviewAt):

    {"status":"IN_PROGRESS","masteryScore":42.5,"nextReviewAt":"2027-01-05T10:00:00Z"}

Task:

    {"title":"Revise joins","scheduledDate":"2026-12-24","estimatedMinutes":45,"topicId":null}

Error:

    {"timestamp":"...","status":400,"error":"Bad Request","message":"Validation failed",
     "path":"/api/notes","validationErrors":{"title":"must not be blank"}}
