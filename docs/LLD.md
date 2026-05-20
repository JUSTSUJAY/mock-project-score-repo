# Low Level Design: TaskWise AI

## Data model

The `users` table stores `id`, `name`, `email`, `password_hash`, `created_at`, and `updated_at`. Email is unique because it is used for login. The `tasks` table stores `id`, `user_id`, `title`, `description`, `priority`, `due_date`, `completed`, `created_at`, and `updated_at`. The `user_id` column is a foreign key to `users.id`, and every task query must filter by the authenticated user's id. The `ai_suggestions` table stores `id`, `task_id`, `summary`, `subtasks_json`, `created_at`, and optionally `provider_trace_id` for debugging.

## API contracts

`POST /api/auth/register` accepts `{ name, email, password }` and returns `{ user, token }`. Password must be at least eight characters. The route hashes the password before insert. `POST /api/auth/login` accepts `{ email, password }` and returns a token if the password matches. Both routes return generic credential errors so attackers cannot enumerate accounts.

`GET /api/tasks` returns the current user's tasks. `POST /api/tasks` accepts `{ title, description, priority, dueDate }`. Title is required and priority must be one of `low`, `medium`, or `high`. `PATCH /api/tasks/:id` accepts partial updates for title, description, priority, due date, and completed status. `DELETE /api/tasks/:id` deletes only if the task belongs to the current user. Missing ownership returns 404 to avoid exposing whether another user's task exists.

`POST /api/ai/breakdown` accepts `{ title, description }`. The route creates a prompt with a strict JSON schema: `{ summary: string, subtasks: string[] }`. The model is instructed to create practical subtasks and avoid claiming that it performed work. The route validates the parsed response before returning it to the client.

## Validation and error handling

Zod schemas live near the routes so a reader can inspect request shape and validation rules quickly. Validation errors return HTTP 400 with a list of fields. Auth failures return 401. Ownership failures return 404. Database connection failures return 503 if detected before query execution, otherwise 500 with a generic message. OpenAI failures return 502 because the upstream provider failed.

Every route handler is wrapped in an async error helper. This prevents missed promise rejections. The central error middleware logs the internal error but returns a safe public message. The frontend API client reads `{ error, details }` and converts it to a toast or inline message. This allows the student to explain both backend status-code selection and frontend user feedback.

## Important functions

`requireAuth` reads the Authorization header, verifies the JWT, and attaches `{ id, email }` to `req.user`. `hashPassword` and `verifyPassword` wrap bcrypt so auth routes do not know hashing details. `createTask`, `listTasksByUser`, `updateTask`, and `deleteTask` use parameterized SQL. `generateTaskBreakdown` builds the AI prompt, calls OpenAI, parses JSON, validates the response, and returns a normalized object.

## Edge cases

If a user tries to create a task with an empty title, validation fails before the database call. If a user tries to update another user's task, the SQL query includes both `id` and `user_id`, so no row is updated. If the JWT is expired, the auth middleware returns 401 and the frontend redirects to login. If the AI provider returns malformed JSON, the server returns a controlled 502 response. If the database insert succeeds but the client times out, the next list request still shows the created task because PostgreSQL committed it.

## Testing strategy

Unit tests cover Zod validation schemas, auth middleware behavior, and AI response normalization. Integration tests mock the database and verify that protected task routes reject missing tokens. Manual tests cover the full happy path from login to task creation to AI breakdown. This testing scope is enough for an MVP and gives viva assessors concrete evidence for reasoning about validation, security, and failure paths.
