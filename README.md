# Hirebook: MERN Job Portal with Resume Builder

A full-stack job portal. Job seekers build a resume (downloadable as PDF), search and apply for jobs, and track applications. Employers post and manage listings and review applicants. An optional admin panel manages users and listings.

**Stack:** MongoDB + Mongoose, Express, React 18 (Vite, React Router, Context API), Node.js, JWT, PDFKit.

## Features

| Area | What you get |
| --- | --- |
| Auth | Register/login with JWT, roles: `jobseeker`, `employer`, `admin`, bcrypt-hashed passwords, rate-limited auth routes |
| Job seeker | Profile (details, skills, education, experience), resume builder with dynamic sections, live preview, 2 templates, PDF download, job search with filters, apply with cover letter and resume snapshot, application tracking, withdraw |
| Employer | Company profile, post/edit/delete listings, applicant counts, view applicants, download their resumes, change application status |
| Admin | Stats, approve/reject employers, deactivate/delete users, delete listings |
| General | Responsive UI, toast notifications, server-side validation (express-validator), central error handling, Helmet, CORS, production static serving |

## Project structure

```
job-portal/
├── server/                 Express API
│   ├── config/db.js
│   ├── models/             User, Job, Application, Resume
│   ├── controllers/        auth, user, job, application, resume, admin
│   ├── routes/
│   ├── middleware/         auth (JWT + roles), validate, error
│   ├── utils/              pdf.js (PDFKit), seedAdmin, resumeFromProfile ...
│   └── server.js
└── client/                 React app (Vite)
    └── src/
        ├── api/axios.js            axios instance + JWT interceptor
        ├── context/                AuthContext, NotifyContext
        ├── components/             Navbar, JobCard, JobForm, ResumePreview ...
        └── pages/                  public, seeker/, employer/, admin/
```

## Getting started

Requirements: Node 18+, and MongoDB running locally or a MongoDB Atlas connection string.

```bash
npm run install:all                      # root + server + client dependencies
cp server/.env.example server/.env       # then edit values (set JWT_SECRET!)
npm run dev                              # API on :5000, React on :5173
```

Open http://localhost:5173. If `ADMIN_EMAIL` and `ADMIN_PASSWORD` are set in `server/.env`, an admin account is created on first start. Set `REQUIRE_EMPLOYER_APPROVAL=true` to make new employers wait for admin approval.

## API overview

All routes are under `/api`. Protected routes need `Authorization: Bearer <token>`.

| Method | Route | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/register`, `/auth/login` | public | Create account / log in |
| GET | `/auth/me` | any user | Current user |
| PUT | `/users/profile`, `/users/password` | any user | Update profile / password |
| GET | `/jobs?q=&location=&jobType=&experienceLevel=&minSalary=&page=` | public | Search jobs |
| GET | `/jobs/:id` | public | Job detail |
| POST/PUT/DELETE | `/jobs`, `/jobs/:id` | employer (owner) | Manage listings |
| GET | `/jobs/mine/list` | employer | Own listings with applicant counts |
| POST | `/applications/:jobId` | job seeker | Apply |
| GET/DELETE | `/applications/mine`, `/applications/:id` | job seeker | Track / withdraw |
| GET | `/applications/job/:jobId` | employer (owner) | Applicants |
| PATCH | `/applications/:id/status` | employer (owner) | Update status |
| GET | `/applications/:id/resume` | employer (owner) | Applicant resume PDF |
| GET/PUT | `/resume` | job seeker | Load / save resume |
| GET | `/resume/from-profile`, `/resume/download` | job seeker | Import from profile / PDF |
| GET/PATCH/DELETE | `/admin/users...`, `/admin/jobs...`, `/admin/stats` | admin | Moderation |

## Deployment

**Single server (simplest, e.g. Render, Railway, a VPS):**

1. `npm run install:all && npm run build` (builds `client/dist`).
2. Set environment variables on the host: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your site URL), plus the optional admin and approval settings.
3. Start with `npm start`. Express serves the API and the built React app together, so no CORS or API URL setup is needed.

**Split hosting (e.g. Vercel + Render):** deploy `server/` as the API and `client/` as a static site, set `VITE_API_URL=https://your-api/api` for the client build, and set the API's `CLIENT_URL` to the client's URL.

## Pushing to GitHub

```bash
git init
git add .
git commit -m "Initial commit: MERN job portal with resume builder"
git branch -M main
git remote add origin https://github.com/<your-username>/<repo-name>.git
git push -u origin main
```

`.env` files are git-ignored. Never commit real secrets.

## Ideas for next steps

- Email notifications on status changes (Nodemailer)
- Saved jobs and job alerts
- Company logos and resume photo uploads
- Automated tests (Jest + Supertest for the API, Vitest for the UI)
