# CIS 3339 Homework 1 – Student Management System

A full-stack Student Management System built with **Vue 3 (Composition API)**, **Vue Router**, **Pinia**, **Express**, and **MongoDB**.

It lets you manage students, courses, and enrollments:

- **Students:** add (name, student ID, phone, ZIP code), search by name or ID, display, and delete
- **Courses:** add (course ID, course name), list, and delete
- **Enrollments:** enroll an existing student in an existing course, and list all students enrolled in a course
- **Data integrity:** duplicate students, courses, and enrollments are rejected; deleting a student or course also deletes its enrollments

---

## Required Software

| Software | Version |
| --- | --- |
| [Node.js](https://nodejs.org/) (includes npm) | 18.18 or newer (22 LTS recommended) |
| [MongoDB Community Edition](https://www.mongodb.com/try/download/community) | 6.0 or newer, running locally |
| A modern web browser | Chrome, Edge, Firefox, or Safari |

## Environment Variables

The real `.env` file is committed in the project root. It points to a local MongoDB instance and contains no credentials:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1
PORT=3000
```

| Variable | Description | Default in `.env` |
| --- | --- | --- |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/cis3339_homework1` |
| `PORT` | Port the Express server listens on | `3000` |

No database setup is required. On startup the server creates the database, the `students`, `courses`, and `enrollments` collections, and all indexes automatically, even if the database is empty or does not exist yet.

---

## Quick Start (Production)

All commands are run from the **project root** (the folder that contains this README).

### 1. Start MongoDB Community Edition

Make sure the MongoDB service is running on `127.0.0.1:27017`:

- **Windows:** MongoDB is usually installed as a service and starts automatically. To start it manually, run `net start MongoDB` in an Administrator terminal, or open *Services* and start **MongoDB Server**.
- **macOS (Homebrew):**
  ```bash
  brew services start mongodb-community
  ```
- **Linux (systemd):**
  ```bash
  sudo systemctl start mongod
  ```
- **Any OS (manual):**
  ```bash
  mongod --dbpath <path-to-a-data-folder>
  ```

### 2. Install dependencies

```bash
npm install
```

### 3. Build the Vue frontend for production

```bash
npm run build
```

This compiles the Vue app into the `dist/` folder.

### 4. Start the server

```bash
npm start
```

### 5. Open the application

**http://localhost:3000**

The Express server serves both the REST API (`/api/...`) and the built Vue application. Refreshing any page (for example `http://localhost:3000/courses`) works and does not return a 404.

---

## Development Mode (optional)

For hot reloading while developing, run the backend and the Vite dev server in two terminals:

```bash
npm run dev:server
```

```bash
npm run dev
```

Then open **http://localhost:5173**. Vite proxies `/api` requests to the Express server on port 3000.

## npm Scripts

| Script | Description |
| --- | --- |
| `npm run build` | Build the Vue frontend for production into `dist/` |
| `npm start` | Start the Express server (API + built frontend) on http://localhost:3000 |
| `npm run dev` | Start the Vite dev server with hot reload on http://localhost:5173 |
| `npm run dev:server` | Start the Express server and restart it on file changes |
| `npm run preview` | Preview the production build with Vite (frontend only) |

---

## Project Structure

```
cis3339-homework1/
├── .env                      # Local MongoDB configuration (committed)
├── package.json              # Root npm configuration for frontend + backend
├── vite.config.js            # Vite build config (frontend/ -> dist/)
├── backend/
│   ├── server.js             # Express app: API routes + serves dist/
│   ├── db.js                 # MongoDB connection, retry, auto-initialization
│   ├── middleware/errors.js  # Error helpers and JSON error handler
│   ├── models/               # Mongoose schemas
│   │   ├── Student.js
│   │   ├── Course.js
│   │   └── Enrollment.js
│   └── routes/               # REST API routes
│       ├── students.js
│       ├── courses.js
│       └── enrollments.js
└── frontend/
    ├── index.html
    └── src/
        ├── main.js           # Creates the Vue app with Pinia and Vue Router
        ├── App.vue           # Layout: header, router view, toasts, dialog
        ├── api.js            # HTTP client for the REST API
        ├── validation.js     # Client-side validation rules
        ├── router/index.js   # Vue Router routes
        ├── stores/           # Pinia stores
        │   ├── students.js
        │   ├── courses.js
        │   ├── enrollments.js
        │   ├── notifications.js
        │   └── confirm.js
        ├── views/            # Routed pages
        │   ├── StudentsView.vue
        │   ├── CoursesView.vue
        │   ├── EnrollmentsView.vue
        │   └── NotFoundView.vue
        ├── components/       # Reusable components
        └── assets/main.css   # Global styles
```

## REST API

All responses are JSON. Errors are returned as `{ "error": "message" }`.

| Method | Endpoint | Description | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/api/health` | Server and database status | 200 | |
| GET | `/api/students?search=term` | List students; optional search by name (partial, case-insensitive) or exact student ID | 200 | |
| GET | `/api/students/:studentId` | Get one student | 200 | 404 |
| POST | `/api/students` | Add a student `{ name, studentId, phone, zip }` | 201 | 400, 409 |
| DELETE | `/api/students/:studentId` | Delete a student and their enrollments | 200 | 404 |
| GET | `/api/courses` | List all courses | 200 | |
| POST | `/api/courses` | Add a course `{ courseId, name }` | 201 | 400, 409 |
| DELETE | `/api/courses/:courseId` | Delete a course and its enrollments | 200 | 404 |
| GET | `/api/courses/:courseId/students` | List students enrolled in a course | 200 | 404 |
| GET | `/api/enrollments` | List all enrollments | 200 | |
| POST | `/api/enrollments` | Enroll a student `{ studentId, courseId }` | 201 | 400, 404, 409 |

If MongoDB is not reachable, API routes return `503` and the server keeps retrying the connection. It recovers automatically once MongoDB is running.

## Data Model (MongoDB)

- **students:** `studentId` (unique, digits), `name`, `phone`, `zip` (5 digits or ZIP+4)
- **courses:** `courseId` (unique, stored in uppercase, e.g. `CIS 3339`), `name`
- **enrollments:** `student` (ref → students), `course` (ref → courses), with a unique compound index on `{ student, course }` to prevent duplicate enrollments

---

## Testing Checklist

1. **Students:** add `John / 1001 / 555-1234 / 77001`, search for `John`, add `Jane / 1002 / 555-5678 / 77002`, try adding ID `1001` again (rejected), then delete John.
2. **Courses:** add `CIS 3339 – Enterprise Applications Development` and `CIS 3368 – Advanced Object-Oriented Programming`, confirm both are listed, try adding `CIS 3339` again (rejected), then delete one course (its enrollments are removed).
3. **Enrollments:** enroll a student in a course, try the same enrollment again (rejected), enroll another student in the same course, then select the course and click **List Students** to see both. Delete a student and confirm their enrollments are removed.
4. **Persistence:** stop the server (`Ctrl+C`), run `npm start` again, refresh the browser, and confirm the data is still there. You can inspect the data with `mongosh`:
   ```bash
   mongosh cis3339_homework1 --eval "db.students.find()"
   ```

## Troubleshooting

- **"Could not connect to MongoDB" in the terminal:** start MongoDB Community Edition (see step 1). The server retries every 5 seconds and connects automatically once MongoDB is up.
- **"The frontend has not been built yet":** run `npm run build`, then `npm start`.
- **Port 3000 already in use:** stop the other process or change `PORT` in `.env`.
