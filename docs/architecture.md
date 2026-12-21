# StudySync AI – System Architecture

**Project:** StudySync AI  
**Version:** 0.1.0  
**Status:** Initial architecture / Day 1  
**Architecture Style:** Modular backend with a separate AI service

---

## 1. Project Overview

StudySync AI is an intelligent academic learning platform designed to help students organize their studies, understand learning materials, practice concepts, and improve their academic performance.

The platform combines a traditional web application with AI-powered capabilities such as Retrieval-Augmented Generation (RAG), personalized study planning, and agentic study assistance.

### Primary Objectives

- Manage subjects, topics, notes, and study plans.
- Track student learning progress.
- Provide answers grounded in uploaded academic materials.
- Generate personalized quizzes and practice questions.
- Analyze student performance and identify weak areas.
- Recommend adaptive study plans using AI.

## 2. Technology Stack

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | React + TypeScript | User interface |
| Core backend | Java 17 + Spring Boot | Business logic and APIs |
| AI backend | Python + FastAPI | AI workflows and integrations |
| Database | PostgreSQL | Persistent application data |
| Vector search | pgvector | Embedding storage and similarity search |
| Agent orchestration | LangGraph | Stateful AI workflows |
| Version control | Git + GitHub | Source code management |

## 3. High-Level Architecture

```mermaid
flowchart TD
    U[Student] --> FE[React + TypeScript Frontend]

    FE -->|REST APIs| BE[Spring Boot Backend]
    FE -->|AI Requests| AI[Python FastAPI Service]

    BE --> DB[(PostgreSQL)]
    AI -->|Authorized requests| BE
    AI -->|Vector search through approved data layer| DB

    AI --> RAG[RAG Pipeline]
    AI --> AG[LangGraph Study Coach]

    RAG --> EMB[Embeddings and Retrieval]
    AG --> TOOLS[Controlled Study Tools]
```

## 4. Component Responsibilities

### 4.1 Frontend – React + TypeScript

Responsible for:

- User registration and login interface.
- Student dashboard.
- Subject and topic management.
- Study planner and progress tracking.
- Notes and learning-material uploads.
- AI tutor chat interface.
- Quiz and performance dashboards.

### 4.2 Core Backend – Spring Boot

Responsible for:

- Authentication and authorization.
- User and role management.
- Subject and topic management.
- Study progress management.
- Notes and document metadata.
- Study plan management.
- Quiz and assessment records.
- Input validation and business rules.
- Secure communication with the AI service.

Spring Boot acts as the authoritative application backend.

### 4.3 AI Service – Python + FastAPI

Responsible for:

- PDF processing and text extraction.
- Document chunking.
- Embedding generation.
- Semantic retrieval.
- Retrieval-Augmented Generation.
- LLM integration.
- LangGraph-based study agents.
- Quiz generation and performance analysis.
- Personalized learning recommendations.

The AI service must use controlled APIs and permissions. It must not execute arbitrary database queries or perform unauthorized user-data access.

### 4.4 Database – PostgreSQL

Stores:

- User information and roles.
- Subjects and topics.
- Learning progress.
- Notes and document metadata.
- Study plans and tasks.
- Quiz attempts and results.
- AI-related metadata.

pgvector will later support vector similarity search for RAG.

## 5. Core Data Flow

### 5.1 Normal Application Request

1. Student interacts with the React frontend.
2. Frontend sends an HTTP request to Spring Boot.
3. Spring Boot controller receives the request.
4. Service layer executes business logic.
5. Repository layer accesses PostgreSQL.
6. Backend returns a JSON response.
7. Frontend displays the result.

### 5.2 AI Tutor Request

1. Student submits a question through the frontend.
2. The request is authenticated and authorized.
3. The AI service receives the question and permitted context.
4. RAG retrieves relevant document chunks.
5. The LLM generates an answer using retrieved context.
6. The response includes source references where possible.
7. The frontend displays the answer and citations.

### 5.3 Adaptive Study Planning

1. Student completes quizzes and learning activities.
2. Spring Boot stores the actual performance data.
3. AI service analyzes permitted performance information.
4. The study coach identifies weak topics and learning priorities.
5. The system proposes updated study recommendations.
6. Spring Boot validates and persists approved changes.

## 6. Security Architecture

Security will be implemented across both services.

- Authentication and authorization are enforced by the core backend.
- Users can access only their authorized resources.
- Backend APIs validate all incoming requests.
- AI tools use explicit permissions and allowlisted operations.
- Uploaded documents are validated before processing.
- AI-generated content is treated as untrusted input.
- Prompt injection and unauthorized tool execution are addressed.
- Sensitive credentials are stored in environment variables.
- API access and important actions are logged.

## 7. Planned Development Releases

| Release | Scope |
|---|---|
| Release 1 | Core application, authentication, subjects, topics, notes, progress and planner |
| Release 2 | Document ingestion, embeddings, vector search and RAG tutor |
| Release 3 | LangGraph study coach, quiz generation, performance analysis and adaptive recommendations |

## 8. Deployment Architecture

During local development, the services run independently:

| Service | Local address |
|---|---|
| React frontend | http://localhost:5173 |
| Spring Boot backend | http://localhost:8080 |
| FastAPI AI service | http://localhost:8000 |
| FastAPI Swagger UI | http://localhost:8000/docs |
| PostgreSQL | localhost:5432 |

The services can later be containerized and deployed independently.

## 9. Architecture Decisions

1. Spring Boot is the authoritative backend for application data and business rules.
2. Python is used for AI because of its AI/ML ecosystem.
3. PostgreSQL is the primary relational database.
4. pgvector is selected to support vector retrieval without introducing a separate vector database initially.
5. LangGraph will orchestrate stateful AI workflows.
6. AI-generated recommendations must be validated before changing persistent student data.
7. The initial system avoids unnecessary microservices and infrastructure complexity.

## 10. Current Implementation Status

**Initial setup completed:**

- [x] PostgreSQL database created.
- [x] React + TypeScript project initialized.
- [x] Spring Boot project initialized.
- [x] Python virtual environment created.
- [x] FastAPI and Uvicorn installed.
- [x] Initial AI service health endpoint created and tested.

**Not implemented yet:**

- [ ] Application database schema and entities.
- [ ] Authentication and authorization.
- [ ] Core REST APIs.
- [ ] Frontend-backend integration.
- [ ] PDF ingestion and RAG.
- [ ] LangGraph study coach.
- [ ] Automated testing and deployment.

---

**Document maintenance:** Update this document whenever a significant architectural decision or system responsibility changes.