# High Level Design: TaskWise AI

## Architecture overview

TaskWise AI uses a simple three-layer web architecture: browser client, Express API server, and PostgreSQL database. The browser renders task forms and lists, sends requests to the backend, stores the JWT in memory or browser storage for the active session, and displays success or error messages. The Express server owns validation, authentication, authorization, business rules, AI prompt construction, and database access. PostgreSQL stores users, tasks, and generated AI suggestions.

The main reason for this architecture is separation of concerns. The frontend should not directly access the database or call OpenAI because that would expose credentials and bypass authorization rules. The backend becomes the trusted boundary where tokens are verified, request bodies are validated, and database queries are scoped to the current user. PostgreSQL is used because the data is relational: tasks belong to users, and AI suggestions belong to tasks.

## Major components

The API gateway is implemented using Express routes. Auth routes handle registration and login. Task routes handle CRUD operations for tasks. AI routes generate subtask suggestions for an authenticated user. Middleware handles CORS, JSON parsing, authentication, request logging, and centralized error formatting.

The database service wraps SQL queries. It uses parameterized queries to prevent SQL injection and keeps route handlers focused on request-level logic. The auth service hashes passwords with bcrypt and signs JWTs with a server-side secret. The AI service builds a constrained prompt and requests structured JSON from OpenAI. The frontend API client centralizes fetch calls and converts backend errors into messages for UI components.

## Request flow

For login, the frontend posts email and password to `/api/auth/login`. The backend validates the body, fetches the user by email, compares the password hash, and returns a signed JWT if credentials are valid. For task creation, the frontend sends `POST /api/tasks` with the JWT. The auth middleware validates the token and attaches `req.user`. The route validates title, priority, and due date. The database service inserts the task with the current user's id. The response includes the created task.

For AI suggestions, the frontend sends a task title and description to `/api/ai/breakdown`. The backend validates the input, builds a prompt that asks for a short summary and five subtasks, and calls OpenAI. The backend parses the structured response. If parsing or the provider call fails, the server returns HTTP 502 with a safe user-facing message. The application does not silently create tasks from AI output; the user must review suggestions.

## Security and reliability

All protected routes require `Authorization: Bearer <token>`. The server never trusts a user id from the request body. It always derives ownership from the verified JWT. SQL queries use parameter placeholders. Passwords are never stored in plain text. Environment variables store secrets such as JWT secret, database URL, and OpenAI API key. The system validates all input with Zod before using it in business logic.

Reliability is handled with explicit try/catch blocks around database and AI calls. Known validation and auth failures return 400 or 401. Unknown errors are logged and returned as 500 without leaking internals. The frontend shows retryable messages to the user. This design keeps failure paths explainable during viva and makes it clear where each responsibility lives.

## Trade-offs

The MVP uses a monolithic Express backend rather than microservices because the product is small and the student should be able to reason about the entire system. JWT is used for simplicity, although a production system may use httpOnly cookies and refresh tokens. The AI route is synchronous for ease of implementation; for long-running generation, a queue could be introduced later. The current architecture is intentionally practical for a capstone-sized project.
