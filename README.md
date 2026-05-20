# TaskWise AI

TaskWise AI is a mock student project used to test the Project Score Assessor prototype. It is intentionally small, but includes enough evidence for PRD, HLD, LLD, REST APIs, authentication, database usage, AI prompt engineering, error handling, testing, and security validation.

## Features

- Register and login users using hashed passwords and JWT sessions.
- Create, list, update, and delete tasks.
- Store tasks in PostgreSQL.
- Generate AI task breakdown suggestions using OpenAI.
- Validate input with Zod.
- Return structured API errors for frontend display.

## Main flows

1. User registers or logs in.
2. Client stores JWT and sends it in the Authorization header.
3. Auth middleware validates the token.
4. Task routes use the database service to persist and retrieve task data.
5. AI route generates subtasks from a title and description.
6. Frontend shows validation or server errors as user-facing messages.
