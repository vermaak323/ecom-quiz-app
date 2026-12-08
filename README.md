# CEC2001 Online MCQ Examination Portal

Full-stack timed MCQ examination portal for **CEC2001 (Introduction to E-Commerce)** built with **React + Vite** (`client/`), **Node.js + Express + MongoDB/Mongoose** (`server/`), and ready for **Vercel** serverless deployment (`api/index.js` + `vercel.json`).

---

## Project Structure

```text
.
├── api/
│   └── index.js         # Vercel Serverless Function entrypoint for /api/*
├── client/              # Vite + React frontend
├── server/              # Express API, Mongoose models, question bank, ExcelJS export
├── package.json         # Root npm workspaces configuration
└── vercel.json          # Vercel build, outputDirectory, and /api rewrites
```

---

## Local Development (with MongoDB)

1. **Install dependencies from the repo root:**
   ```bash
   npm install
   ```

2. **Configure `server/.env`:**
   ```bash
   cp server/.env.example server/.env
   ```
   Paste your MongoDB URI and a strong faculty PIN in `server/.env`:
   ```env
   PORT=5001
   MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/cec2001_exam_portal
   FACULTY_PIN=your_strong_faculty_pin
   CORS_ORIGIN=*
   EXAM_DURATION_MINUTES=20
   SUBMISSION_GRACE_MINUTES=2
   ```

3. **Run backend and frontend in two terminals:**
   ```bash
   npm run dev:server
   npm run dev:client
   ```
   Open `http://127.0.0.1:5173`.

---

## Deploying to Vercel

1. **MongoDB Atlas Network Access:**
   In MongoDB Atlas → **Network Access**, allow access from `0.0.0.0/0` (required for dynamic Vercel serverless IPs) and ensure your database user has read/write permissions.

2. **Environment Variables in Vercel:**
   In **Vercel Project Settings → Environment Variables**, add:
   - `MONGODB_URI` — Your MongoDB Atlas connection string
   - `FACULTY_PIN` — Strong PIN for `/api/faculty/*` access
   - `CORS_ORIGIN` — Your Vercel production URL (or `*`)
   - `EXAM_DURATION_MINUTES` — `20`
   - `SUBMISSION_GRACE_MINUTES` — `2`

3. **Deploy:**
   Push to GitHub and import the repository in Vercel (or run `npx vercel --prod`). `vercel.json` automatically builds `client/dist` and routes `/api/*` to `api/index.js`.
