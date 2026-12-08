# SkillSwap – Student Skill Exchange Platform

Full-stack project: **React + Vite + Tailwind + Framer Motion** frontend, **Spring Boot 3 + JWT + JPA** backend, **MySQL** database.

```
SkillSwap/
├── backend/    Spring Boot API (port 8080)
├── frontend/   React app (port 5173)
├── database/   schema.sql (tables + sample skills)
└── docs/       ARCHITECTURE.md (design system, ER diagram, API plan)
```

## Setup

1. **Database**: open MySQL Workbench and run `database/schema.sql`.
2. **Backend**
   ```bash
   cd backend
   # optional: set DB_USERNAME, DB_PASSWORD, JWT_SECRET
   mvn spring-boot:run
   ```
   Swagger UI: http://localhost:8080/swagger-ui.html
3. **Frontend**
   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```
   App: http://localhost:5173

## Demo logins (seeded automatically on first start)

| Role | Email | Password |
|---|---|---|
| Admin | admin@skillswap.com | Admin@123 |
| Student | rohan@example.com | Password@123 |
| Student | priya@example.com | Password@123 |

Tables are created automatically (`ddl-auto=update`), so running `database/schema.sql` is optional.

## Docs
- `docs/API_CONTRACT.md` – every endpoint and JSON shape
- `docs/POSTMAN_TESTING.md` – Postman test guide
- `docs/ARCHITECTURE.md` – design system, ER diagram, matching algorithm

## Status
Backend (all modules) and frontend (all 15 pages + animations) are written. The frontend build passes. Run `mvn test` once to confirm the backend compiles on your machine.
