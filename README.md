# JobTrack – Smart Job Application Management System

## 1. Project Overview

JobTrack is a full-stack MERN application that helps job seekers organize and manage their job applications in one place.

It provides a centralized dashboard to track application statuses, manage interview schedules, view application activity and monitor job-search progress.

The application supports multiple user accounts. Each user can securely access and manage only their own job applications, interviews and activity records.

## 2. Features

### Authentication and Security
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication using secure HttpOnly cookies.
- Protected frontend routes and backend APIs.
- User logout and authenticated session checking.
- Multi-user data isolation.
- Ownership validation for application and interview operations.

### Job Application Management
- Add, view, edit and delete job applications.
- Track application statuses:
  - Applied
  - Interview
  - Offer
  - Rejected
- Store company name, job title, location, salary, employment type, application date and notes.
- Search, filter and sort applications.

### Dashboard
- User-specific dashboard.
- Dynamic application statistics.
- Application status distribution.
- Upcoming interview information.
- Recent application activity.
- Dynamic user profile and sidebar information.

### Activity Tracking
- Automatically record application creation, updates and deletion.
- View recent activity.
- Browse activity history with pagination.
- Preserve activity history even after an application is deleted.

### Interview Management
- Schedule interviews for existing job applications.
- Select interview types: Video Call, Phone Call, In-person and Other.
- Edit and delete interview schedules.
- View upcoming interviews.
- Manage interviews through a calendar.
- Automatically delete linked interview schedules when an application is deleted.

## 3. Technologies Used

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcryptjs, HttpOnly Cookies |
| API | REST API, JSON |
| Testing | Node.js Test Runner, MongoDB Test Database |
| Development Tools | VS Code, Code0 Extension, Git, GitHub |

## 4. Application Architecture

JobTrack follows a client-server architecture.

**Frontend**
- React components for the dashboard and application interface.
- Authentication context for managing the logged-in user.
- Protected routes for authenticated pages.
- API service modules for communicating with the backend.

**Backend**
- Express.js REST API.
- Controllers for handling application, activity, interview and authentication operations.
- Mongoose models for MongoDB data management.
- Middleware for authentication, authorization and request validation.

**Database**
- MongoDB stores user accounts, job applications, interview schedules and activity records.
- Application, interview and activity records are associated with their respective users.
- Backend queries enforce user ownership.

### Project Structure

```text
JobTrack/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── auth/
│   │   ├── data/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── server.js
│   ├── package.json
│   └── .env.example
│
├── .gitignore
└── README.md
```

## 5. Requirements

- Node.js 18 or newer
- npm
- MongoDB Atlas account or MongoDB connection string
- Git

## 6. Installation and Setup

Clone the repository:

```bash
git clone https://github.com/AbhiKonge/JobTrack.git
cd JobTrack
```

### Step 1: Configure the Backend

```bash
cd backend
npm install
```

Copy the environment example file:

**PowerShell:**

```powershell
Copy-Item .env.example .env
```

**macOS/Linux:**

```bash
cp .env.example .env
```

Configure the following environment variables in `backend/.env` using the names and settings provided in `.env.example`:

- MongoDB connection string.
- JWT secret (use a random secret of at least 32 characters).
- JWT expiration settings.
- CORS origin.
- Authentication cookie settings.

Keep `.env` private. Never commit database credentials or JWT secrets to GitHub.

Start the backend:

```bash
npm run dev
```

The backend API runs at:

```text
http://localhost:5000
```

Check the health endpoint:

```text
http://localhost:5000/api/health
```

### Step 2: Configure the Frontend

Open another terminal from the project root:

```bash
cd frontend
npm install
```

Copy the frontend environment example:

**PowerShell:**

```powershell
Copy-Item .env.example .env
```

**macOS/Linux:**

```bash
cp .env.example .env
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite, normally:

```text
http://localhost:5173
```

The Vite development server proxies `/api` requests to the backend at `http://localhost:5000`.

## 7. REST API

The backend provides REST APIs for authentication, job applications, activity tracking and interview management.

### Job Applications

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/applications` | List the authenticated user's applications |
| GET | `/api/applications/:id` | Get an application |
| POST | `/api/applications` | Create an application |
| PATCH | `/api/applications/:id` | Update an application |
| DELETE | `/api/applications/:id` | Delete an application |

Supported query parameters include `search`, `status`, `sortBy` and `sortOrder`.

### Application Activity

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/activities` | Retrieve the authenticated user's activity history |

Supports pagination using `page` and `limit`, and filtering by `applicationId`.

### Interviews

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/interviews` | List interview schedules |
| GET | `/api/interviews/:id` | Get an interview |
| POST | `/api/interviews` | Schedule an interview |
| PATCH | `/api/interviews/:id` | Update an interview |
| DELETE | `/api/interviews/:id` | Delete an interview |

Supports filtering by application, date range and upcoming status.

**Security:** Application, activity and interview APIs require authentication. Records are scoped to the authenticated user. Attempts to access another user's records are rejected.

## 8. Testing and Validation

Backend integration tests use a separate MongoDB test database.

Create `backend/.env.test` with a dedicated test database connection string. The database name must contain `test`.

Run backend tests from the project root:

```bash
npm --prefix backend test
```

The test suite covers:
- User registration and login.
- Password hashing and authentication.
- Application CRUD operations.
- Multi-user data isolation.
- Activity persistence and pagination.
- Interview scheduling and management.
- Input validation and error handling.
- Application deletion and linked interview cleanup.

**Latest verification results:**
- Backend: 20 tests passed.
- Frontend: Production build completed successfully.

Build the frontend:

```bash
cd frontend
npm run build
```

## 9. Screenshots and Demonstration

Add screenshots of the actual running application in this section.

Suggested screenshots:

1. Registration and Login.
2. Main Dashboard.
3. Job Applications Management.
4. Application Details or Form.
5. Interview Calendar.
6. Activity History.

Store screenshots in a folder such as `docs/screenshots/` and link them here.

Example:

```markdown
![JobTrack Dashboard](docs/screenshots/dashboard.png)
```

**Live Demo:** Add a deployed application URL here if available.

## 10. AI Development Experience – Code0

The Code0 VS Code Extension was used during the development process to assist with understanding, implementation and development tasks.

The following table documents the specific activities. Complete each entry with the actual Code0 assistance you used and the verification you personally performed.

| No. | Development Activity | How Code0 Helped | Independent Verification | Outcome |
|--------|--------|--------|--------|--------|
| 1 | Backend API Development | Assisted in understanding and implementing Express.js REST APIs for job application CRUD operations. | Tested GET, POST, PATCH and DELETE endpoints and verified database records. | Successfully implemented job application management APIs. |
| 2 | User Authentication | Assisted with implementing registration, login, JWT authentication and password hashing using bcrypt. | Tested registration, login, logout, invalid credentials and protected routes. | Implemented secure multi-user authentication. |
| 3 | Multi-User Data Isolation | Helped review user ownership checks and database queries to ensure users access only their own records. | Tested using two separate accounts and verified that one user could not access another user's applications. | Successfully implemented user-specific data access. |
| 4 | React Frontend Development | Assisted with developing and refining React components for the dashboard, sidebar, application management and authentication pages. | Tested navigation, forms, dashboard statistics and responsive UI behaviour. | Improved the frontend structure and user experience. |
| 5 | Testing and Debugging | Assisted in identifying issues, reviewing backend logic and improving error handling and test cases. | Ran backend integration tests and frontend production build. | Achieved 20 passing backend tests and a successful frontend build. |

All generated or suggested code was reviewed and tested as part of the development process. Final implementation decisions and verification were performed by the developer.

## 11. Known Limitations

- The application currently runs as a local development setup unless separately deployed.
- MongoDB Atlas connectivity and valid environment configuration are required.
- Email verification and password reset functionality are not currently included.
- Application data is limited to the features implemented in the current version.

## 12. Author

**Abhishek Konge**

GitHub: https://github.com/AbhiKonge

## 13. Repository

https://github.com/AbhiKonge/JobTrack