
# StudySync AI — Database Design

## Database
- PostgreSQL
- Database name: studysync_ai
- Primary key strategy: UUID
- Timestamp strategy: TIMESTAMPTZ

## Core tables

### User management
- users

### Academic structure
- branches
- subjects
- topics

### Student learning
- user_subjects
- topic_progress
- notes

### Study planning
- study_plans
- study_tasks

## Important relationships

- One branch has many subjects.
- One subject has many topics.
- Users and subjects have a many-to-many relationship.
- Users and topics have a many-to-many relationship through topic_progress.
- One user has many notes.
- One user has many study plans.
- One study plan has many study tasks.

## Security principles

- Student-specific records are scoped to the authenticated user.
- Foreign keys maintain referential integrity.
- Unique constraints prevent duplicate relationships.
- Check constraints enforce valid statuses and score ranges.
- Indexes support common dashboard and revision queries.

## Future database additions

- documents
- document_chunks
- embeddings
- quizzes
- questions
- quiz_attempts
- quiz_answers
- agent_sessions
