# Product Requirements Document: TaskWise AI

## Product overview

TaskWise AI is a productivity application for students who struggle to convert large academic or project goals into small executable tasks. The product allows a user to create tasks manually, organize them by priority and due date, and optionally ask an AI assistant to break a large task into smaller subtasks. The goal is not to replace student planning, but to help students start faster and reason about the next practical action.

The target users are undergraduate students working on coursework, capstone projects, internship preparation, or personal learning plans. These users often have vague goals such as "finish backend project" or "prepare for database viva". TaskWise AI should convert that vague goal into clearer steps like setting up schema, writing routes, testing error handling, and preparing explanation notes.

## Problem statement

Students frequently create large tasks that are too broad to execute. When the task is vague, they postpone it or spend too much time deciding what to do first. Existing todo applications can store tasks, but they usually do not help with decomposition or context-aware suggestions. The product should provide a simple task tracker plus an AI-assisted breakdown feature that produces editable subtasks.

## User personas

Primary persona: a student developer who has multiple academic tasks and wants a lightweight project tracker. The student is comfortable with web apps, but does not want a complex project management tool. Secondary persona: a mentor or reviewer who wants to see whether a student can plan work in a structured way.

## Goals

The first goal is to allow secure task management for authenticated users. Users should only see their own tasks. The second goal is to allow AI-assisted subtask generation from a title and optional description. The third goal is to handle invalid input and server failures gracefully so the user receives actionable feedback. The fourth goal is to keep the design simple enough that students can explain the system during a viva.

## Non-goals

The MVP will not include team collaboration, file attachments, calendar integrations, mobile push notifications, or advanced analytics. It will also not allow the AI to automatically create tasks without user confirmation. Suggestions must remain editable because the user owns the final task plan.

## Functional requirements

1. A visitor can register with name, email, and password.
2. A registered user can log in and receive a JWT token.
3. A user can create a task with title, optional description, priority, and due date.
4. A user can list only their own tasks sorted by due date and priority.
5. A user can update task completion status.
6. A user can delete a task.
7. A user can request AI-generated subtasks for a given task title and description.
8. The AI response must be returned as structured JSON containing a summary and subtask list.
9. The API must return validation errors when required fields are missing.
10. The frontend must show user-friendly errors when an API request fails.

## Acceptance criteria

A user should be able to complete the full flow from registration to task creation without manual database access. If the user submits an empty title, the API should return HTTP 400 with a clear message. If the user sends a request without a JWT, protected routes should return HTTP 401. If the OpenAI service fails, the AI endpoint should return a safe fallback message and should not crash the server. A user must never receive another user's tasks. The application should include at least one automated test for validation and one for auth behavior.

## Success metrics

For the MVP, success is measured by whether a student can create at least three tasks, generate subtasks for one task, and explain the request flow from frontend to backend to database. Another success metric is that invalid input and missing auth are handled consistently. The project is intentionally designed so that the student can defend decisions about REST design, schema design, JWT auth, prompt design, and error handling during a viva.
