# CEC2001 Online MCQ Examination Portal — Backend API

Production-ready **RESTful Backend API** built with **Node.js, Express.js, and MongoDB (Mongoose)** for the **CEC2001 (Introduction to E-Commerce)** online MCQ examination portal.

---

## Project Architecture

```text
server/
├── src/
│   ├── config/          # MongoDB connection & Zod environment validation
│   ├── constants/       # Server-side 20-MCQ question bank (Modules 1 & 2)
│   ├── controllers/     # Route handlers (examController, facultyController)
│   ├── middleware/      # Error handler, timing-safe PIN auth, Zod validator, rate limiters
│   ├── models/          # Mongoose schemas (Attempt, Result)
│   ├── routes/          # Express routers (examRoutes, facultyRoutes)
│   ├── services/        # Server-side grading service & ExcelJS export service
│   └── app.js           # Express app configuration
├── tests/               # Automated unit & API integration tests (node:test)
├── server.js            # Application entry point & graceful shutdown
├── .env.example         # Environment variables template
└── package.json
```

---

## Setup & Running

1. **Navigate to the server directory and install dependencies:**
   ```bash
   cd server
   npm install
   ```

2. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your MongoDB connection string and a strong faculty PIN (minimum 4 characters, recommended 12+ random characters).

3. **Start the server:**
   - Development (with auto-reload):
     ```bash
     npm run dev
     ```
   - Production:
     ```bash
     npm start
     ```

4. **Run automated tests:**
   ```bash
   npm test
   ```

---

## Environment Variables (`.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `PORT` | No | `5000` | HTTP port the Express server listens on |
| `MONGODB_URI` | **Yes** | — | MongoDB connection URI (e.g. `mongodb://localhost:27017/cec2001_exam_portal`) |
| `FACULTY_PIN` | **Yes** | — | Secret PIN required in `x-faculty-pin` header for `/api/faculty/*` routes |
| `CORS_ORIGIN` | No | `*` | Allowed CORS origin(s); supports `*` or comma-separated origins |
| `EXAM_DURATION_MINUTES` | No | `20` | Exam time limit in minutes |
| `SUBMISSION_GRACE_MINUTES` | No | `2` | Extra server-side grace window in minutes for network latency on submit |

---

## REST API Endpoint Reference

| Method | Endpoint | Auth | Rate Limited | Description |
| --- | --- | --- | --- | --- |
| `GET` | `/api/health` | Public | No | Health check returning `{ status: "ok", timestamp }` |
| `POST` | `/api/exam/start` | Public | Yes (60 / 15m) | Validates student info, creates `IN_PROGRESS` attempt, returns `attemptToken` & 20 sanitized questions |
| `POST` | `/api/exam/submit` | Public | No | Enforces timer (20 + 2 min), prevents duplicate submissions, grades server-side, persists `Result`, returns score & review |
| `POST` | `/api/faculty/verify` | `x-faculty-pin` | Yes (20 / 15m) | Timing-safe verification of faculty PIN |
| `GET` | `/api/faculty/results` | `x-faculty-pin` | Yes (20 / 15m) | Lists all student results (newest first) and summary statistics |
| `GET` | `/api/faculty/export` | `x-faculty-pin` | Yes (20 / 15m) | Streams an in-memory `.xlsx` report of all student results |

### Error Response Format
All validation, auth, rate-limit, and server errors return a consistent JSON structure:
```json
{
  "success": false,
  "message": "Human-readable error description",
  "errors": [
    { "field": "email", "message": "email must be a valid email address" }
  ]
}
```
