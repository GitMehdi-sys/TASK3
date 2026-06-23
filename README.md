# CodeAlpha Task 3 - MERN Project Management Tool

Advanced MERN implementation for the CodeAlpha project-management task.

## Features

- React project dashboard with multi-column board, task search, drag-and-drop movement, task detail modal, comments, checklists, notifications, and member management.
- Express REST API with JWT authentication.
- MongoDB persistence through Mongoose models for users, projects, tasks, and notifications.
- Socket.io live board sync for collaborative updates.
- Seed script with demo users, a project, columns, tasks, comments, and notifications.

## Run

```bash
cp .env.example backend/.env
npm run setup
npm run seed
npm run dev
```

Frontend: `http://localhost:5174`

Backend: `http://localhost:5003`

Demo login:

```text
demo@codealpha.dev
demo12345
```
