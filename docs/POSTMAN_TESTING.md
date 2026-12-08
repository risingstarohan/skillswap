# SkillSwap API - Postman Testing Guide

Base URL: `http://localhost:8080/api` (Swagger UI: `http://localhost:8080/swagger-ui.html`).
Start the backend with MySQL running; demo data is seeded on first startup (`app.seed.enabled=true`).

## Seeded logins
| Role | Email | Password |
|---|---|---|
| ADMIN | admin@skillswap.com | Admin@123 |
| STUDENT | rohan@example.com (teaches Java, wants React) | Password@123 |
| STUDENT | priya@example.com (teaches React, wants Java) | Password@123 |
| STUDENT | amit@, sneha@, rahul@, kavya@example.com | Password@123 |

Set a Postman collection variable `token`, and use `Authorization: Bearer {{token}}` on everything except register/login.

## Ordered walkthrough
1. **Login** `POST /auth/login` `{ "email": "rohan@example.com", "password": "Password@123" }` -> copy `token`.
   Register: `POST /auth/register` `{ "fullName": "New Student", "email": "new@example.com", "password": "Password@123", "college": "ABES", "yearOfStudy": 2 }` (201; duplicate email 409).
2. **Me** `GET /auth/me`.
3. **Students** `GET /students?q=abes`, `GET /students/{id}`, `PUT /students/{id}` (self only)
   `{ "fullName": "Rohan Chaudhary", "college": "ABES Engineering College", "department": "CSE (AI & ML)", "yearOfStudy": 3, "bio": "Java dev", "location": "Ghaziabad", "availability": "Evenings" }`
4. **Skills** `GET /skills?q=java&sort=popular`, `GET /skills/categories`, `POST /skills` `{ "name": "Rust", "category": "Programming", "description": "Systems language", "icon": "code" }`.
   Admin only: `PUT /skills/{id}` (same body), `DELETE /skills/{id}`.
5. **My skills** `GET /my-skills`; `POST /my-skills/teach` `{ "skillId": 6, "level": "INTERMEDIATE" }`; `POST /my-skills/learn` `{ "skillId": 7, "priority": "HIGH" }`;
   `PUT /my-skills/teach/{id}` `{ "level": "ADVANCED" }`; `PUT /my-skills/learn/{id}` `{ "priority": "LOW" }`; `DELETE /my-skills/teach/{id}`.
6. **Matches** `GET /matches` (sorted by matchPercentage).
7. **Exchange requests** (log in as Rohan) `POST /exchange-requests`
   `{ "receiverId": 4, "offeredSkillId": 1, "wantedSkillId": 3, "message": "Let's swap!" }` (201; duplicate 409; self 400).
   `GET /exchange-requests/sent`, `/received`. Receiver (Priya): `PUT /exchange-requests/{id}/accept` or `/reject`. Sender: `/cancel`. Either: `/complete` (when ACCEPTED).
8. **Sessions** `POST /sessions`
   `{ "exchangeRequestId": 1, "title": "Spring Boot basics", "scheduledStart": "2026-12-05T18:00:00", "scheduledEnd": "2026-12-05T19:00:00", "mode": "ONLINE", "meetingLink": "https://meet.google.com/abc-defg-hij" }`
   `GET /sessions?status=PROPOSED`; other participant: `PUT /sessions/{id}/accept`; then `/complete`. Also `/reject`, `/cancel`, and `PUT /sessions/{id}` (reschedule, proposer only).
9. **Reviews** `POST /reviews` `{ "sessionId": 3, "rating": 5, "comment": "Great session" }` (session must be COMPLETED; duplicate 409).
   `GET /reviews/student/{id}`, `GET /reviews/given`, `GET /reviews/student/{id}/summary`.
10. **Notifications** `GET /notifications`, `GET /notifications/unread-count`, `PUT /notifications/{id}/read`, `PUT /notifications/read-all`.
11. **Dashboard** `GET /dashboard`.
12. **Reports** `POST /reports` `{ "reportedId": 5, "type": "REPORT", "reason": "No-show for the agreed session" }` (type: REPORT | DISPUTE; optional `sessionId`).
13. **Admin** (log in as admin; students get 403) `GET /admin/dashboard`, `GET /admin/users`,
    `PUT /admin/users/{id}/status` `{ "status": "SUSPENDED" }`, `GET /admin/reports`,
    `PUT /admin/reports/{id}` `{ "status": "RESOLVED", "adminNote": "Handled" }`, `GET /admin/requests`, `GET /admin/sessions`.

Errors share one shape: `{ "timestamp", "status", "message", "errors": { "field": "msg" } }` (401 no/bad token, 403 wrong role, 404, 409).
