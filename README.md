# Task Manager API — Java Spring Boot

> **Language note**: Implemented in Java 21 with Spring Boot 3.2 instead of Go, as noted per the assignment instructions.

## Tech Stack

| Concern | Choice |
|---|---|
| Framework | Spring Boot 3.2 |
| Language | Java 21 |
| Auth | Spring Security + JJWT 0.12 (HS256) |
| Database | PostgreSQL 16 |
| Migrations | Flyway |
| Password hashing | BCrypt (cost 12) |
| Logging | SLF4J + Logback (structured) |
| Testing | JUnit 5 + Testcontainers |

---

## Project Structure

```
src/
├── main/java/com/taskmanager/
│   ├── config/          SecurityConfig.java
│   ├── controller/      AuthController, ProjectController, TaskController
│   ├── dto/
│   │   ├── request/     AuthRequests, ProjectRequests, TaskRequests
│   │   └── response/    Responses (all response DTOs)
│   ├── entity/          User, Project, Task
│   ├── exception/       GlobalExceptionHandler + custom exceptions
│   ├── repository/      UserRepository, ProjectRepository, TaskRepository
│   ├── security/        JwtService, JwtAuthFilter, AuthPrincipal
│   └── service/         AuthService, ProjectService, TaskService
└── main/resources/
    ├── application.yml
    └── db/migration/
        └── V1__init_schema.sql
```

---

## Prerequisites

- Java 21+
- Maven 3.9+
- PostgreSQL 16 (or Docker)
- Docker (for integration tests via Testcontainers)

---

## Quick Start

### 1. Start PostgreSQL (Docker)

```bash
docker run -d \
  --name taskmanager-db \
  -e POSTGRES_DB=taskmanager \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -p 5432:5432 \
  postgres:16-alpine
```

### 2. Configure environment (optional — defaults work with above)

```bash
export DB_URL=jdbc:postgresql://localhost:5432/taskmanager
export DB_USER=postgres
export DB_PASS=postgres
export JWT_SECRET=your-256-bit-secret-key-here-make-it-long-enough
```

### 3. Build and run

```bash
./mvnw clean package -DskipTests
java -jar target/task-manager-0.0.1-SNAPSHOT.jar
```

Or with Maven directly:
```bash
./mvnw spring-boot:run
```

Flyway migrations run automatically on startup.

### 4. Run integration tests

```bash
./mvnw test
```

Tests use Testcontainers — Docker must be running. No manual DB setup required.

---

## API Reference

### Authentication

#### `POST /auth/register`
```json
// Request
{ "name": "Alice", "email": "alice@example.com", "password": "password123" }

// Response 201
{ "id": "uuid", "name": "Alice", "email": "alice@example.com", "createdAt": "..." }
```

#### `POST /auth/login`
```json
// Request
{ "email": "alice@example.com", "password": "password123" }

// Response 200
{
  "accessToken": "eyJ...",
  "tokenType": "Bearer",
  "expiresIn": 86400,
  "userId": "uuid",
  "email": "alice@example.com"
}
```

All subsequent requests require: `Authorization: Bearer <token>`

---

### Projects

| Method | Endpoint | Description |
|---|---|---|
| GET | `/projects` | List accessible projects (paginated) |
| POST | `/projects` | Create project |
| GET | `/projects/:id` | Get project + tasks |
| PATCH | `/projects/:id` | Update name/description (owner only) |
| DELETE | `/projects/:id` | Delete project + tasks (owner only) |
| GET | `/projects/:id/stats` | Task counts by status and assignee |

**Pagination**: `?page=1&limit=20`

---

### Tasks

| Method | Endpoint | Description |
|---|---|---|
| GET | `/projects/:id/tasks` | List tasks with optional filters |
| POST | `/projects/:id/tasks` | Create task |
| PATCH | `/tasks/:id` | Update task fields |
| DELETE | `/tasks/:id` | Delete (owner or creator only) |

**Filters**: `?status=todo|in_progress|done`, `?assignee=<uuid>`, `?page=1&limit=20`

---

## Error Responses

```json
// 400 Validation error
{ "error": "validation failed", "fields": { "email": "is required" } }

// 401 Unauthenticated
{ "error": "unauthorized" }

// 403 Forbidden
{ "error": "only the project owner can perform this action" }

// 404 Not found
{ "error": "not found" }
```

---

## Design Decisions

- **No ORM**: Uses Spring's `JdbcClient` (introduced in Spring 6.1) for all SQL — explicit, readable, no magic
- **Flyway**: Schema managed entirely via versioned SQL migrations in `db/migration/`
- **Circular dependency**: `TaskService` uses `@Lazy` on `ProjectRepository` to avoid a Spring circular dep with `ProjectService`
- **401 vs 403**: 401 is returned by the security filter for missing/invalid tokens; 403 is thrown explicitly by the service layer for authorization failures — never conflated
- **Graceful shutdown**: `server.shutdown: graceful` + `spring.lifecycle.timeout-per-shutdown-phase: 30s` drains in-flight requests on SIGTERM
- **Password hashing**: `BCryptPasswordEncoder(12)` — cost factor 12 as required
- **JWT claims**: Includes `user_id` (subject) and `email` as required; 24-hour expiry
- **Stats endpoint**: `GET /projects/:id/stats` returns task counts grouped by status and by assignee name
