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

## REST API

The JSON API is served at `http://localhost:5000`. The health endpoint is `GET /api/health`.

### Job applications

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/applications` | List applications. Optional query parameters: `search`, `status`, `sortBy`, and `sortOrder`. |
| GET | `/api/applications/:id` | Get one application's details. |
| POST | `/api/applications` | Create an application. |
| PATCH | `/api/applications/:id` | Update one or more application fields. |
| DELETE | `/api/applications/:id` | Delete an application and its linked interview schedules. |

Application records use `companyName`, `jobTitle`, `jobDescription`, `location`, `employmentType`, `salaryMin`, `salaryMax`, `applicationDate`, `applicationUrl`, `status`, and `notes`. Company name, job title, application date, and status are required. Status must be `Applied`, `Interview`, `Offer`, or `Rejected`; employment type may be `Full-time`, `Part-time`, `Contract`, `Internship`, `Temporary`, or `Other`. Salary values must be non-negative, and the maximum cannot be lower than the minimum.

Search matches company name, job title, or location. Status filters accept the four status values above. `sortBy` accepts `applicationDate`, `companyName`, `jobTitle`, or `createdAt`; `sortOrder` accepts `asc` or `desc` (defaults are `applicationDate` and `desc`). For example:

```text
GET /api/applications?status=Interview&sortBy=applicationDate&sortOrder=desc
```

### Application activity

Application creation, updates, and deletion are recorded in MongoDB and shown in the dashboard's Recent Activity panel and activity history. Activity records keep company and job-title snapshots, so deletion of an application does not remove its history.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/activities` | List the latest activity records with pagination. |

Optional query parameters are `page` (positive integer, defaults to `1`), `limit` (integer from `1` to `100`, defaults to `10`), and `applicationId` (a MongoDB application ID). Results are newest first and include an `activities` array plus `pagination` metadata (`page`, `limit`, `total`, and `totalPages`). Each activity includes `activityType` (`created`, `updated`, or `deleted`), `companyName`, `jobTitle`, and `occurredAt`.

### Interviews

Interview schedules are stored in MongoDB and linked to an existing application through `applicationId`. The dashboard shows upcoming interviews; the Calendar page can display and manage schedules by date.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/interviews` | List schedules in ascending date and time order. |
| GET | `/api/interviews/:id` | Get one interview schedule. |
| POST | `/api/interviews` | Schedule an interview for an existing application. |
| PATCH | `/api/interviews/:id` | Update one or more interview fields. |
| DELETE | `/api/interviews/:id` | Delete an interview schedule. |

The list endpoint optionally accepts `applicationId`, `from`, `to`, and `upcoming` (`true` or `false`). `from` and `to` are date/time values; when both are provided, `from` must not be after `to`. The response contains an `interviews` array, each with its populated application company name and job title.

Create an interview with `applicationId`, `scheduledAt` (an ISO date/time string), and `type`. Valid types are `Video Call`, `Phone Call`, `In-person`, and `Other`. `notes` is optional. For example:

```json
{
  "applicationId": "<existing-application-id>",
  "scheduledAt": "2027-01-15T14:30:00.000Z",
  "type": "Video Call",
  "notes": "Ask about the product design process"
}
```

Deleting an application also deletes its linked interview schedules. The API currently has no authentication, so do not expose it publicly.

## Backend tests

The integration tests use a separate MongoDB database and never use `MONGODB_URI`. Create `backend/.env.test` with a dedicated test database connection string. The database name in the URI must contain `test`; the test files reject a missing URI or a database name without that marker. Keep this local file private; it is ignored by Git.

From the project root, run:

```bash
npm --prefix backend test
```

The tests load `backend/.env.test` before connecting and exercise activity persistence, interview CRUD, validation, and application-to-interview cascade deletion.

## Project structure

```text
frontend/   React application and Vite configuration
backend/    Express REST API, Mongoose model, and MongoDB connection
```

The health endpoint remains available at `GET /api/health`.
