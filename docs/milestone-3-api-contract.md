# Milestone 3 API contract (read from the backend source)

All routes need `Authorization: Bearer <token>`. Personal data is scoped to the token's user; no request
takes a user ID. Errors: `{timestamp,status,error,message,path,validationErrors}`.
Pages: `{content,page,size,totalElements,totalPages}`; `page` from 0, `size` at most 100.

## Responses
- Branch `{id,name,code}`
- Subject `{id,name,code,branchId,branchName}`
- Topic `{id,subjectId,title,description|null,sequenceNumber}`
- Progress `{topicId,topicTitle,subjectId,status,masteryScore,lastStudiedAt|null,nextReviewAt|null,updatedAt}`
- ProgressSummary `{totalTopics,completedTopics,inProgressTopics,notStartedTopics,averageMastery,completionPercentage}`
- Dashboard: ProgressSummary fields plus `{user,selectedSubjects,weakTopics[],revisionDue[],todaysTasks[],upcomingTasks[]}`
- Note `{id,topicId|null,title,content,createdAt,updatedAt}`
- StudyPlan `{id,title,startDate,endDate,status,createdAt}` (ACTIVE, COMPLETED, PAUSED)
- StudyTask `{id,studyPlanId,topicId|null,title,description|null,scheduledDate,estimatedMinutes,status}`
  (PENDING, IN_PROGRESS, COMPLETED, SKIPPED)
- Progress status: NOT_STARTED, IN_PROGRESS, COMPLETED

## Endpoints
| Endpoint | Body or query | Result and errors |
|---|---|---|
| GET /api/branches | | Branch[] |
| POST /api/branches, PUT /{id} (ADMIN) | name (100), code (20, `[A-Za-z0-9_-]`) | 201/200; 409 duplicate |
| DELETE /api/branches/{id} (ADMIN) | | 204; 409 if it has subjects |
| GET /api/subjects | page,size | Page of Subject |
| GET /api/branches/{id}/subjects, GET /api/subjects/{id} | | Subject[] / Subject |
| POST /api/subjects, PUT /{id} (ADMIN) | branchId, name (150), code (30) | 201/200; 409 duplicate code in branch |
| DELETE /api/subjects/{id} (ADMIN) | | 204; 409 if it has topics or enrolments |
| GET /api/me/subjects | | Subject[] |
| POST, DELETE /api/me/subjects/{id} | | 201 (409 if enrolled) / 204 (404 if not) |
| GET /api/subjects/{id}/topics, GET /api/topics/{id} | | Topic[] / Topic |
| POST /api/subjects/{id}/topics, PUT /api/topics/{id} (ADMIN) | title (200), description (10000), sequenceNumber > 0 | 409 position in use |
| PUT /api/subjects/{id}/topics/order (ADMIN) | orderedTopicIds (all of them) | Topic[] |
| DELETE /api/topics/{id} (ADMIN) | | 409 if used by notes, tasks or progress |
| GET /api/me/progress | page,size | Page of Progress (enrolled subjects) |
| GET /api/me/progress/summary, /weak, /revision | | summary; weak and due lists (max 100) |
| GET, PUT /api/me/progress/{topicId} | PUT: status, masteryScore (0 to 100, 2 decimals), nextReviewAt (replaced, may be null) | 403 if not enrolled |
| PATCH /api/me/progress/{topicId}/complete | | Progress; safe to repeat |
| GET /api/dashboard | | Dashboard |
| GET, POST /api/notes | POST: topicId?, title (200), content (100000) | Page / 201 |
| GET, PUT, DELETE /api/notes/{id} | | 404 if missing or not yours |
| GET /api/notes/search, /api/topics/{id}/notes | keyword (1 to 100), page, size | Page |
| GET, POST /api/study-plans | title (200), startDate, endDate (today or later on create) | StudyPlan[] / 201 |
| GET, PUT, DELETE /api/study-plans/{id}; PATCH /status | | 404 if not yours; PUT 400 if tasks fall outside dates |
| GET, POST /api/study-plans/{id}/tasks | topicId?, title, description?, scheduledDate (inside plan), estimatedMinutes (1 to 1440) | |
| GET, PUT, DELETE /api/tasks/{id}; PATCH /status | | 404 if not yours |
| GET /api/tasks/today, /upcoming, /overdue | | StudyTask[] from ACTIVE plans |

## Gaps (no backend change made)
- No per-subject progress endpoint: the UI groups the paged progress list by subject.
- Note search and topic filter cannot be combined.
- No subject or topic text search. No prerequisites or activity history.
- No admin endpoint to change user roles.
