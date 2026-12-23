# Backend architecture

Controller -> Service -> Repository -> PostgreSQL. Controllers handle HTTP and validation only.
Services hold rules, ownership checks and transactions. Entities never leave the service layer.

## Packages (com.studysync.backend)
- config: clock and time zone
- security: JWT creation, filter, filter chain
- common: exceptions, error and page responses, paging
- auth, user
- academic.branch, academic.subject (includes student selection), academic.topic
- progress, notes, studyplan (plans and tasks), dashboard
- controller: the existing health check

## Data rules
- Personal entities store foreign keys as UUIDs, which avoids lazy loading and N+1 queries.
- Branches with subjects, and subjects with topics or selections, cannot be deleted.
- A topic cannot be deleted once notes, tasks or student progress use it.
- Unselecting a subject keeps progress; it is hidden until the subject is selected again.
- Selecting a subject, or adding a topic to a selected subject, creates NOT_STARTED progress rows.
- Weak topic: started, with mastery below the threshold. Revision due: next_review_at is not in the future.
- Average mastery counts untouched topics as 0.
- Upcoming, overdue and today's tasks come from ACTIVE plans. Upcoming and overdue show open tasks only.
- List limits: weak, revision, upcoming and overdue return at most 100 (dashboard previews 10).

## AI service boundary (design only, not implemented)
The backend stays the only owner of user data. The FastAPI service will never get database
credentials. The backend will call it with a short-lived service credential and pass only the
data needed for one request. Any callback API must use fixed, validated DTOs, act for one
explicit user, and offer no SQL or generic query operation.
