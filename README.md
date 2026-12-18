# JobTrack

JobTrack is a React and Vite frontend with an Express and Mongoose backend for tracking job applications.

## Requirements

- Node.js 18 or newer
- npm
- A MongoDB Atlas cluster and connection string

## Getting started

Open two terminals from the project root.

### 1. Configure and run the backend

```bash
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and replace the placeholders in `MONGODB_URI` with your Atlas username, password, and cluster address. In PowerShell, use `Copy-Item .env.example .env`; in macOS/Linux, use `cp .env.example .env`. Keep `.env` private and do not commit it. Make sure your Atlas network access settings allow your development machine.

```bash
npm run dev
```

The API listens on `http://localhost:5000`. Check that it is running at `http://localhost:5000/api/health`.

### 2. Run the frontend

In the second terminal, from the project root:

```bash
cd frontend
npm install
```

Copy `frontend/.env.example` to `frontend/.env`, then start Vite:

```bash
npm run dev
```

Open the local URL printed by Vite. Requests to `/api` are proxied to the backend at `http://localhost:5000`.

## Job applications API

The API uses JSON and is available at `http://localhost:5000/api/applications`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/applications` | List applications; supports `search`, `status`, `sortBy`, and `sortOrder` query parameters. |
| GET | `/api/applications/:id` | Get one application's details. |
| POST | `/api/applications` | Create an application. |
| PATCH | `/api/applications/:id` | Update application fields. |
| DELETE | `/api/applications/:id` | Delete an application. |

Application records use `companyName`, `jobTitle`, `jobDescription`, `location`, `employmentType`, `salaryMin`, `salaryMax`, `applicationDate`, `applicationUrl`, `status`, and `notes`. Company name, job title, application date, and status are required. Status must be `Applied`, `Interview`, `Offer`, or `Rejected`; employment type may be `Full-time`, `Part-time`, `Contract`, `Internship`, `Temporary`, or `Other`. Salary values must be non-negative, and the maximum cannot be lower than the minimum.

For example, list interviews ordered by most recently applied:

```text
GET /api/applications?status=Interview&sortBy=applicationDate&sortOrder=desc
```

The API currently has no authentication, so do not expose it publicly.

## Project structure

```text
frontend/   React application and Vite configuration
backend/    Express REST API, Mongoose model, and MongoDB connection
```

The health endpoint remains available at `GET /api/health`.
