# Run Instructions

## Prerequisites

- Java 17
- MySQL 8
- Maven 3.9+
- Node.js 18+

## Database

Create a database (optional, app can auto-create):

- DB: `lms`
- User/Pass: update in `lms-erp-api/src/main/resources/application.yml`

## Backend (Spring Boot)

From the repo root:

- `.\mvnw.cmd -v`
- `.\mvnw.cmd -DskipTests package`
- Run API module:
  - `.\mvnw.cmd -pl lms-erp-api spring-boot:run`

Backend runs on:

- `http://localhost:8080`

Login endpoint:

- `POST http://localhost:8080/api/auth/login`

## Frontend (React + Vite)

- `cd lms-erp-frontend`
- `npm install`
- `npm run dev`

Frontend runs on:

- `http://localhost:5173`

## Configuration Notes

- Update `jwt.secret` in `lms-erp-api/src/main/resources/application.yml` (must be 32+ chars)
- If you change backend port, set `VITE_API_BASE_URL` in `lms-erp-frontend/.env`
