# StudySync AI

A study platform: React frontend, Spring Boot backend, PostgreSQL. The AI service is not built yet.

## Features
Sign-up and login, profile, subject enrolment, topics with status and mastery, progress, dashboard,
notes, study plans and tasks, and admin management of branches, subjects and topics.

## Run
Needs Java 17, PostgreSQL and Node 22.22 or newer. See `backend/README.md` for first-time setup.

    # terminal 1
    cd backend
    set -a; source .env; set +a
    ./mvnw spring-boot:run

    # terminal 2
    cd frontend
    npm install
    npm run dev        # http://localhost:5173

## Test
    cd frontend && npm run build && npm run lint && npm test
    cd backend && ./mvnw clean test     # needs the studysync_ai_test database
