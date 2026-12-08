# SkillSwap API Contract (source of truth for backend AND frontend)

Base URL `http://localhost:8080/api`. JSON. Auth: `Authorization: Bearer <jwt>` on everything except `/auth/register`, `/auth/login`, Swagger.
Dates: `createdAt` = ISO instant string; session times = local datetime `yyyy-MM-ddTHH:mm:ss` (no zone).
Error body (all non-2xx): `{ "timestamp": "...", "status": 400, "message": "text", "errors": { "field": "msg" } }` (`errors` only for validation). 401 bad/missing token or bad login, 403 wrong role, 404 not found, 409 duplicate/conflict.
Roles: STUDENT, ADMIN. `/api/admin/**` is ADMIN only. All other endpoints need any logged-in user.
Lists are plain JSON arrays. Optional `page` (0-based) and `size` query params may be supported on `/students` and `/skills`, returning the same array plus header `X-Total-Count`.

## Shared shapes
- **UserSummary**: `{ id, fullName, college, department, yearOfStudy, profilePictureUrl, averageRating }`
- **SkillRef**: `{ id, name }`
- **Skill**: `{ id, name, category, description, icon }`
- **UserSkill**: `{ id, skillId, name, category, level, priority }` (teach items have `level` = BEGINNER|INTERMEDIATE|ADVANCED and `priority` null; learn items have `priority` = LOW|MEDIUM|HIGH and `level` null; `id` is the link-row id used for edit/delete)
- **Student**: `{ id, fullName, email, college, department, yearOfStudy, bio, profilePictureUrl, location, availability, averageRating, reviewCount, completedExchanges, teachSkills: UserSkill[], learnSkills: UserSkill[] }` (`id` = user id)
- **Notification**: `{ id, type: REQUEST|SESSION|REVIEW|SYSTEM, title, message, read, createdAt }`

## Auth
- `POST /auth/register` `{ fullName, email, password(min 8), college?, department?, yearOfStudy? }` → 201 `AuthResponse`
- `POST /auth/login` `{ email, password }` → `AuthResponse`
- `GET /auth/me` → `{ id, fullName, email, role }`
- **AuthResponse**: `{ token, user: { id, fullName, email, role } }`
- Suspended users cannot log in (403 "Account suspended").

## Students
- `GET /students?q=` → Student[] (role STUDENT only, excludes self? NO: includes everyone with role STUDENT; `q` matches name/college/department)
- `GET /students/{id}` → Student
- `PUT /students/{id}` (self only, else 403) `{ fullName, college, department, yearOfStudy, bio, profilePictureUrl, location, availability }` → Student

## Skills catalogue
- `GET /skills?q=&category=&sort=name|category|popular` → Skill[] + each item also has `teacherCount` (int, number of students teaching it)
- `GET /skills/categories` → string[]
- `POST /skills` `{ name, category, description?, icon? }` (any logged-in user) → 201 Skill; 409 if name exists
- `PUT /skills/{id}`, `DELETE /skills/{id}` (ADMIN only) → Skill / 204

## My skills
- `GET /my-skills` → `{ teach: UserSkill[], learn: UserSkill[] }`
- `POST /my-skills/teach` `{ skillId, level }` → 201 UserSkill (409 if already added)
- `POST /my-skills/learn` `{ skillId, priority }` → 201 UserSkill
- `PUT /my-skills/teach/{id}` `{ level }`, `PUT /my-skills/learn/{id}` `{ priority }` → UserSkill
- `DELETE /my-skills/teach/{id}`, `DELETE /my-skills/learn/{id}` → 204

## Matches (rule-based reciprocal)
- `GET /matches` → Match[]; sorted by matchPercentage desc
- **Match**: `{ student: Student, matchPercentage, canLearnFromThem: SkillRef[], canTeachThem: SkillRef[] }`
  - canLearnFromThem = my learn ∩ their teach; canTeachThem = my teach ∩ their learn. Only returned when BOTH non-empty.
  - matchPercentage = min(100, round(100 * (|a|+|b|) / (|myLearn|+|theirLearn|))) where a=canLearnFromThem, b=canTeachThem.

## Exchange requests
- **ExchangeRequest**: `{ id, sender: UserSummary, receiver: UserSummary, offeredSkill: SkillRef, wantedSkill: SkillRef, message, status: PENDING|ACCEPTED|REJECTED|CANCELLED|COMPLETED, createdAt }`
  - offeredSkill = skill the sender teaches; wantedSkill = skill the sender wants to learn.
- `POST /exchange-requests` `{ receiverId, offeredSkillId, wantedSkillId, message? }` → 201 ExchangeRequest. 409 if identical PENDING/ACCEPTED request exists. 400 if sending to self.
- `GET /exchange-requests/received`, `GET /exchange-requests/sent` → ExchangeRequest[] (newest first)
- `PUT /exchange-requests/{id}/accept|reject` (receiver only, must be PENDING)
- `PUT /exchange-requests/{id}/cancel` (sender only, PENDING)
- `PUT /exchange-requests/{id}/complete` (either party, must be ACCEPTED) → COMPLETED; increments `completedExchanges` for both
- All return the updated ExchangeRequest and create notifications for the other party.

## Sessions
- **Session**: `{ id, exchangeRequestId, title, scheduledStart, scheduledEnd, mode: ONLINE|OFFLINE, meetingLink, status: PROPOSED|UPCOMING|COMPLETED|CANCELLED, proposedBy: UserSummary, partner: UserSummary, skillSummary, canReview, reviewed }`
  - `partner` = the other participant relative to the caller. `skillSummary` e.g. "Java ⇄ React". `canReview` = status COMPLETED and caller has not reviewed. `reviewed` = caller already reviewed.
- `POST /sessions` `{ exchangeRequestId, title, scheduledStart, scheduledEnd, mode, meetingLink? }` → 201 Session (status PROPOSED; request must be ACCEPTED and caller a participant; end after start; start in future)
- `PUT /sessions/{id}` same body (proposer only, PROPOSED) → reschedule
- `GET /sessions?status=PROPOSED|UPCOMING|COMPLETED|CANCELLED` (status optional) → Session[] for caller, ordered by start asc
- `PUT /sessions/{id}/accept` (non-proposer, PROPOSED → UPCOMING), `/reject` (non-proposer, PROPOSED → CANCELLED), `/cancel` (participant, PROPOSED/UPCOMING → CANCELLED), `/complete` (participant, UPCOMING → COMPLETED) → Session

## Reviews
- **Review**: `{ id, sessionId, reviewer: UserSummary, reviewee: UserSummary, rating(1-5), comment, createdAt }`
- `POST /reviews` `{ sessionId, rating, comment? }` → 201 Review. Session must be COMPLETED, caller a participant, 409 if already reviewed. Reviewee = partner. Recomputes reviewee averageRating/reviewCount.
- `GET /reviews/student/{id}` → Review[] (received); `GET /reviews/given` → Review[] by caller
- `GET /reviews/student/{id}/summary` → `{ average, count, distribution: { "1":n, "2":n, "3":n, "4":n, "5":n } }`

## Notifications
- `GET /notifications` → Notification[] newest first; `GET /notifications/unread-count` → `{ count }`
- `PUT /notifications/{id}/read` → Notification; `PUT /notifications/read-all` → `{ updated }`
- Created automatically for: request received/accepted/rejected/cancelled, session proposed/accepted/rejected/cancelled/completed, review received.

## Dashboard (student)
- `GET /dashboard` → `{ totalSkills, pendingRequests, upcomingSessions, averageRating, recentActivity: Notification[] (latest 5) }` (`totalSkills` = teach + learn count; `pendingRequests` = PENDING received)

## Reports
- `POST /reports` `{ reportedId?, sessionId?, type: REPORT|DISPUTE, reason }` → 201 `{ id, status }`

## Admin (ADMIN only)
- `GET /admin/dashboard` → `{ totalStudents, totalSkills, totalExchangeRequests, activeSessions, openReports, recentUsers: AdminUser[] }`
- `GET /admin/users` → AdminUser[]; **AdminUser**: `{ id, fullName, email, role, status: ACTIVE|SUSPENDED, createdAt }`
- `PUT /admin/users/{id}/status` `{ status }` → AdminUser (cannot suspend self)
- `GET /admin/reports` → `{ id, reporter: UserSummary, reported: UserSummary|null, type, reason, status: OPEN|IN_REVIEW|RESOLVED|DISMISSED, adminNote, createdAt }[]`
- `PUT /admin/reports/{id}` `{ status, adminNote? }` → same shape
- `GET /admin/requests` → ExchangeRequest[]; `GET /admin/sessions` → Session[] (all; `partner` = receiver-side participant, `canReview`/`reviewed` false)

## Seed data (created on first startup if DB empty)
- Skills catalogue (14), admin `admin@skillswap.com` / `Admin@123`, students all with password `Password@123`: rohan@example.com (Rohan Chaudhary, teaches Java, wants React), priya@example.com (teaches React, wants Java), amit@example.com, sneha@example.com, rahul@example.com, kavya@example.com, plus sample requests, sessions, reviews, notifications so every screen has data.
