# StudySync AI Backend

Java 17, Spring Boot 4.2.1, PostgreSQL. A feature-oriented modular monolith.

## Set up
1. Back up the database: `pg_dump -U teju studysync_ai > backup.sql`
2. Inspect your schema and compare it with `src/test/resources/db/test-schema.sql`:
   `psql -U teju -d studysync_ai -f ../database/inspect_schema.sql`
3. Optional indexes: `psql -U teju -d studysync_ai -f ../database/migrations/001_add_query_indexes.sql`
4. `cp .env.example .env`, then set `JWT_SECRET` (`openssl rand -base64 48`).

Spring Boot does not read `.env` by itself. Load it into your shell:

    set -a; source .env; set +a
    DDL_AUTO=validate ./mvnw spring-boot:run    # first run: fails on mapping/schema mismatches
    ./mvnw spring-boot:run

## Environment variables
| Name | Default |
|---|---|
| DB_URL | jdbc:postgresql://localhost:5432/studysync_ai |
| DB_USERNAME | teju |
| DB_PASSWORD | empty |
| JWT_SECRET | required, at least 32 bytes |
| JWT_EXPIRATION | 1h |
| CORS_ALLOWED_ORIGINS | http://localhost:5173,http://localhost:3000 |
| APP_TIMEZONE | Asia/Kolkata (defines "today" for tasks) |
| WEAK_TOPIC_THRESHOLD | 50 |
| DDL_AUTO | none |
| SHOW_SQL | false |

## Tests
Integration tests need a separate local database. Its name must end in `_test`.

    createdb -O teju studysync_ai_test
    set -a; source .env; set +a
    ./mvnw clean test

The tests create missing tables there and add rows. They never drop anything.

## Make the first admin
Registration always creates a STUDENT. Promote one account by hand:

    psql -U teju -d studysync_ai -c "UPDATE users SET role='ADMIN' WHERE email='you@example.com';"

## Try it
    B=http://localhost:8080/api
    curl -s $B/health
    curl -s -X POST $B/auth/register -H 'Content-Type: application/json' \
      -d '{"fullName":"Teju","email":"you@example.com","password":"change-me-123"}'
    TOKEN=$(curl -s -X POST $B/auth/login -H 'Content-Type: application/json' \
      -d '{"email":"you@example.com","password":"change-me-123"}' | sed 's/.*"accessToken":"\([^"]*\)".*/\1/')
    curl -s $B/auth/me -H "Authorization: Bearer $TOKEN"
    # after promoting the account to ADMIN:
    curl -s -X POST $B/branches -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
      -d '{"name":"Computer Science","code":"CSE"}'
    curl -s $B/dashboard -H "Authorization: Bearer $TOKEN"

Import `docs/studysync.postman_collection.json` into Postman for every endpoint.
