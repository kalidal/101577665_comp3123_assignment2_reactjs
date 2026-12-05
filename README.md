# COMP3123 Assignment 2 — Employee Management (MERN)

A full-stack employee management application using React, Express, MongoDB and Docker Compose.

## Architecture

Browser → React/Vite frontend → Axios/REST API → Express backend → Mongoose → MongoDB.
MongoDB is accessed only by the backend. Docker Compose runs MongoDB, Mongo Express, backend and frontend.

## Requirements

- Docker Desktop with Docker Compose
- Git
- Node.js 22+ and npm (only needed for local development outside Docker)

## Run with Docker

1. Copy `.env.example` to `.env`.
2. Replace `JWT_SECRET` with a long random secret and change the Mongo Express password.
3. From the project root run:

   ```bash
   docker compose up --build
   ```

4. Open:
   - Frontend: http://localhost:3000
   - Backend health: http://localhost:5000/health
   - Mongo Express: http://localhost:8081

Stop with `docker compose down`. Keep database data with the named `mongo-data` volume. To intentionally erase the database, use `docker compose down -v`.

## Environment variables

| Variable | Purpose |
|---|---|
| `JWT_SECRET` | Signs JWTs; never commit the real value |
| `MONGO_EXPRESS_USER` | Mongo Express login |
| `MONGO_EXPRESS_PASSWORD` | Mongo Express password |
| `MONGODB_URI` | MongoDB connection string; Compose supplies the internal service hostname |
| `PORT` | Backend port |
| `JWT_EXPIRES_IN` | Token lifetime |
| `CORS_ORIGIN` | Permitted browser origin |

## API

Base URL: `/api/v1`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/user/signup` | Register |
| POST | `/user/login` | Login; returns JWT |
| GET | `/emp/employees` | List current user's employees |
| POST | `/emp/employees` | Create employee; multipart form |
| GET | `/emp/employees/search?department=...&position=...` | Search current user's employees |
| GET | `/emp/employees/:eid` | Get one employee |
| PUT | `/emp/employees/:eid` | Update employee; multipart form |
| DELETE | `/emp/employees?eid=...` | Delete employee |
| GET | `/health` | Health check |

Protected employee requests require `Authorization: Bearer <token>`.

## Security

- Passwords are hashed with bcrypt before storage.
- JWT middleware protects employee endpoints.
- Employee database queries include the authenticated user's ID.
- Helmet adds security headers.
- CORS is restricted to the configured frontend origin.
- Login and signup are rate limited.
- Request validation uses express-validator.
- Profile images accept JPEG, PNG and WebP only, with a 2 MB limit and generated filenames.
- Uploaded images and logs are stored in Docker named volumes.
- Do not commit `.env`, passwords, tokens, uploads or `node_modules`.

## Logging and health

Backend logs are written to `backend/logs/app.log` in local development and to the `backend-logs` Docker volume in Compose. Logs must not contain passwords or JWT values. `GET /health` returns API and MongoDB connection status.

## Frontend routes

- `/login`
- `/signup`
- `/employees`
- `/employees/add`
- `/employees/:id`
- `/employees/:id/edit`

The frontend stores the JWT in localStorage and Axios attaches it to API requests. A 401 response clears the local session.



