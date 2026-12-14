# LoopCart

LoopCart is a React/Vite storefront connected to the existing Spring Boot REST API. The backend uses PostgreSQL.

## Requirements

- Java 17
- Maven 3.6.3 or later
- Node.js and npm
- PostgreSQL

## Create and configure the database

1. Start PostgreSQL and connect with pgAdmin or `psql` as a database administrator.
2. Create the database:

   ```sql
   CREATE DATABASE loopcart;
   ```

   The copied backend is configured to connect to `localhost:5432/loopcart` as the `postgres` user. If you use another PostgreSQL username or host, update `backend/src/main/resources/application.properties`.
3. Copy `backend/.env.example` to `backend/.env` and set `DB_PASSWORD` to the password for that PostgreSQL user. For OTP and other email features, set `EMAIL_USERNAME` to the Gmail account used to send mail and `EMAIL_APP_PASSWORD` to an app password generated for that same account. Gmail app passwords require 2-Step Verification; do not use your regular Gmail password. Restart the backend after changing `.env`.
4. Start the backend. JPA creates and updates tables from the entity classes (`spring.jpa.hibernate.ddl-auto=update`); the application does not run SQL initialization scripts automatically.

Do not run the copied `backend/schema.sql` as a setup step: it contains destructive `DROP TABLE` statements. A new database only needs to be created before starting the application.

## Run locally

From the repository root, open two terminals.

Backend:

```powershell
cd backend
mvn spring-boot:run
```

The API listens at `http://localhost:8080/api`; Swagger UI is at `http://localhost:8080/swagger-ui/index.html`.

Frontend:

```powershell
cd frontend
npm ci
npm run dev
```

Vite serves the frontend at `http://localhost:5173`. Its API base defaults to `http://localhost:8080/api`. To use another backend address, copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_BASE_URL` to the API base URL. The backend CORS configuration allows the default Vite origin.
