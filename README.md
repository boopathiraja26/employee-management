# Employee Management

## Overview

A full-stack employee registration, authentication, and profile application built for the PS Softwares internship recruitment assessment. It uses React and a PostgreSQL-backed Express API.

## Implemented features

- Employee registration and login
- Bcrypt password hashing
- HttpOnly JWT authentication cookie
- Protected profile dashboard
- Session restoration after refresh
- Logout with browser-session cookie clearing
- React Hook Form and Zod validation
- Responsive, accessible Employee Portal UI

## Folder structure

```text
employee-management/
├── client/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   └── schemas/
├── server/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── utils/
│   └── tests/
└── package.json
```

## Technology stack

- React 19, Vite, Tailwind CSS, React Router
- React Hook Form, Zod, Axios, Lucide React
- Node.js, Express
- PostgreSQL and Prisma ORM
- Bcrypt, JSON Web Tokens
- Vitest and Supertest

## Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- PostgreSQL 13 or newer

## Installation

```powershell
npm run install:all
```

Create environment files:

```powershell
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```

Set real values in `server/.env`. The client intentionally uses relative `/api` URLs.

Server environment variables:

| Variable | Purpose |
|---|---|
| `PORT` | API port, normally `5000` |
| `NODE_ENV` | `development`, `test`, or `production` |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Secret used to sign and verify JWTs |
| `JWT_EXPIRES_IN` | Token lifetime, normally `1h` |
| `CLIENT_URL` | Allowed frontend origin |

Generate a strong JWT secret locally:

```powershell
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## PostgreSQL setup

Create the database in PostgreSQL:

```sql
CREATE DATABASE employee_management;
```

Set `DATABASE_URL` in `server/.env`, for example:

```text
DATABASE_URL=postgresql://USERNAME:PASSWORD@localhost:5432/employee_management
```

Then generate the client and apply migrations:

```powershell
npm run prisma:generate --prefix server
npm run prisma:migrate --prefix server
```

For a non-development deployment:

```powershell
npm run prisma:deploy --prefix server
```

Do not run reset commands against existing recruitment or production data.

## Development

```powershell
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:5000
- Health: http://localhost:5000/api/health

## Production

```powershell
npm run build
$env:NODE_ENV="production"
npm start --prefix server
```

The Express server serves the built frontend and API when `NODE_ENV=production`.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Basic application health |
| POST | `/api/auth/register` | Register an employee |
| POST | `/api/auth/login` | Authenticate and set cookie |
| GET | `/api/auth/me` | Get authenticated profile |
| POST | `/api/auth/logout` | Clear authentication cookie |

Registration example:

```json
{
  "firstName": "Alex",
  "lastName": "Sharma",
  "age": 28,
  "gender": "MALE",
  "phoneNumber": "9876543210",
  "email": "alex@example.com",
  "password": "StrongPassword123"
}
```

Login example:

```json
{
  "email": "alex@example.com",
  "password": "StrongPassword123"
}
```

## Authentication and security

- Passwords are hashed with bcrypt at 12 rounds.
- JWTs contain the employee UUID subject and expire after one hour by default.
- The JWT is stored only in an HttpOnly cookie.
- Logout clears the browser cookie; it does not revoke a stolen token before its expiry.
- Profile responses use `Cache-Control: no-store`.
- Authentication endpoints are rate limited.
- CORS has an explicit origin allowlist and credential support.
- State-changing requests reject cross-site requests and allowed origins are validated.
- Request bodies are limited to 100 KB and Helmet adds security headers.

## Testing

```powershell
npm test
```

Backend tests use Vitest and Supertest. Database-backed manual verification should use disposable records and must not run against development or production data without an isolated test database.

Frontend checks:

```powershell
npm run lint --prefix client
npm run build --prefix client
```

## Application workflow

1. A visitor opens `/register` and submits validated personal details.
2. The API validates, normalizes the email, hashes the password, and stores the employee.
3. The visitor signs in at `/login`.
4. The API verifies the bcrypt password and sets an HttpOnly JWT cookie.
5. `/dashboard` verifies the session and loads `/api/auth/me`.
6. Logout clears the authentication cookie and redirects to `/login`.

## Assumptions and limitations

- Employee age must be between 18 and 100 inclusive.
- Indian 10-digit mobile numbers and international E.164 numbers are accepted.
- No profile editing, password reset, admin features, or social login are included.
- Actual PostgreSQL migration application requires configured database credentials and a running PostgreSQL instance.
