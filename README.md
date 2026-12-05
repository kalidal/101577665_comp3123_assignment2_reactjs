# COMP3123 Assignment 2 — Employee Management (MERN)

A full-stack employee management application built using React, Express, MongoDB, and Docker Compose.

## Architecture

Browser → React frontend → Axios / REST API → Express backend → Mongoose → MongoDB.

The frontend communicates with the backend through REST API endpoints. MongoDB is accessed only by the backend.

Docker Compose runs the following services:

- **Frontend:** React application served through Nginx.
- **Backend:** Node.js and Express REST API.
- **MongoDB:** Database for users and employee records.
- **Mongo Express:** Browser-based MongoDB administration interface.

## Requirements

- Docker Desktop with Docker Compose
- Git
- Node.js 22+ and npm (only required for local development outside Docker)

## Running the Application with Docker

1. Clone the repository and navigate to the project root.
2. Copy `.env.example` to `.env`.
3. Update the environment variables. Use a strong JWT secret and change the Mongo Express password.
4. Run:

```bash
docker compose up --build
```

5. Open the application:

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend health | http://localhost:5000/health |
| Mongo Express | http://localhost:8081 |

To stop the containers:

```bash
docker compose down
```

Database data is preserved in the named `mongo-data` volume.

To remove the containers and database volume:

```bash
docker compose down -v
```

**Warning:** The `-v` option deletes the stored database data.

## Environment Variables

| Variable | Purpose |
|---|---|
| `JWT_SECRET` | Secret used to sign authentication tokens |
| `JWT_EXPIRES_IN` | JWT expiration duration |
| `MONGODB_URI` | MongoDB connection string |
| `PORT` | Backend server port |
| `CORS_ORIGIN` | Permitted frontend origin |
| `MONGO_EXPRESS_USER` | Mongo Express username |
| `MONGO_EXPRESS_PASSWORD` | Mongo Express password |

Never commit the actual `.env` file or expose passwords and JWT secrets.

## API Endpoints

Base API URL: `http://localhost:5000/api/v1`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/user/signup` | Register a new user |
| POST | `/user/login` | Authenticate and receive a JWT |
| GET | `/emp/employees` | List the authenticated user's employees |
| POST | `/emp/employees` | Create an employee |
| GET | `/emp/employees/search` | Search employees by department and/or position |
| GET | `/emp/employees/:eid` | Retrieve an employee |
| PUT | `/emp/employees/:eid` | Update an employee |
| DELETE | `/emp/employees?eid=:eid` | Delete an employee |

Health endpoint: `GET http://localhost:5000/health`

### Authentication

Employee endpoints are protected and require a JWT:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Employee Profile Picture Upload

Employee creation and updates support multipart form-data.

The image field must be named:

```text
profile_picture
```

Supported formats:

- JPEG
- PNG
- WebP

Maximum image size: **2 MB**.

## Security

- Passwords are hashed using bcrypt before being stored in MongoDB.
- JWT authentication protects employee endpoints.
- Employee queries are restricted to the authenticated user's ID.
- Helmet adds HTTP security headers.
- CORS is restricted to the configured frontend origin.
- Login and signup endpoints use rate limiting.
- Request validation is implemented using express-validator.
- Uploaded images are checked for valid image formats and assigned generated filenames.
- Uploaded images and application logs use Docker named volumes.
- Environment files, passwords, tokens, and dependency folders are excluded from Git.

## Logging and Health Monitoring

The backend uses Morgan for HTTP request logging.

Application logs are written to `backend/logs/app.log` during local development and stored in the `backend-logs` Docker volume when running through Compose.

The `/health` endpoint reports the API and MongoDB connection status.

## Frontend Routes

| Route | Description |
|---|---|
| `/login` | User login |
| `/signup` | User registration |
| `/employees` | Employee listing |
| `/employees/add` | Add an employee |
| `/employees/:id` | View employee details |
| `/employees/:id/edit` | Edit an employee |

The frontend uses React Router for navigation and Axios for API communication. JWT authentication is maintained using localStorage, and Axios attaches the token to protected requests