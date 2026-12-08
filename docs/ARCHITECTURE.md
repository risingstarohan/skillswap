# SkillSwap – Phase 1: Architecture

## 1. Reference image analysis

The portfolio image shows 15 screens sharing one design language.

| Area | Observation |
|---|---|
| Layout | Public pages (landing, login, register) are light/white. App pages use a **navy sidebar (left) + light content area**, with a top search bar. |
| Sidebar items | Dashboard, Browse Skills, My Skills, Skill Matches, Exchange Requests, Sessions, Reviews, Notifications (badge), Profile, Settings, Logout. Admin sidebar: Dashboard, Users, Skills, Exchange Requests, Sessions, Reports, Disputes, Settings. |
| Cards | White, rounded (12–16px), soft shadow, 1px light border. |
| Accents | Indigo/violet primary, blue secondary, green for success/accepted, amber for pending, red for reject/cancel. |
| Tabs | Pill tabs with counts (e.g. Received (3) / Sent (2) / Completed (8) / Cancelled (1)). |
| Stats | 4 stat tiles on dashboard (Total Skills, Pending Requests, Upcoming Sessions, Rating). |
| Matches | Avatar, name, dept/year, teach/learn chips, match % (e.g. 99%), View Profile + Send Request. |

## 2. Design system

- **Colors**: navy `#0F172A` (sidebar), primary `#4F46E5`, secondary `#3B82F6`, accent `#7C3AED`, success `#16A34A`, warning `#F59E0B`, danger `#DC2626`, background `#F8FAFC`, card `#FFFFFF`, text `#0F172A` / muted `#64748B`.
- **Type**: Inter (400/500/600/700). H1 40–56px landing, H2 24px, body 14–16px.
- **Radius / shadow**: 12px cards, 8px inputs, full pills for tabs/chips; `shadow-sm` default, `shadow-lg` on hover.
- **Spacing**: 4px grid (Tailwind scale).
- **Icons**: Lucide React.

## 3. Animation plan (Framer Motion)

All variants live in `frontend/src/animations/`.

| Requirement | Implementation |
|---|---|
| Text sliding down / up on load | `fadeSlideDown`, `fadeSlideUp` variants + `staggerContainer` for hero headline, word-by-word |
| Images sliding in while scrolling | `<Reveal>` component using `whileInView` (`once: true`), directions: up, down, left, right |
| Parallax / floating images | `useScroll` + `useTransform` for hero illustration; looping `float` variant for skill cards |
| Page transitions | `AnimatePresence mode="wait"` around routes in `PageTransition` wrapper |
| Page tab shifting | Sliding active-pill with `layoutId` and content swap via `AnimatePresence` (direction-aware slide left/right) in a reusable `AnimatedTabs` |
| Sidebar | active item highlight uses shared `layoutId`; collapse on mobile with slide-in drawer |
| Dashboard | count-up stat numbers, card stagger, hover lift (`whileHover y:-4`) |
| Matches | animated progress ring/bar for match % |
| Feedback | Modal scale/fade, dropdown, toast slide, skeleton shimmer |
| Accessibility | `useReducedMotion()` disables transforms (fade only) |

## 4. System architecture

```
React (Vite, Tailwind, Framer Motion)  --Axios + JWT-->  Spring Boot REST API  --JPA/Hibernate-->  MySQL
        :5173                                                  :8080                                  :3306
```

Backend layers: `controller → service → repository → entity`, with `dto` + `mapper` between controller and service, `security` (JWT filter), `exception` (global handler).

## 5. ER diagram

```mermaid
erDiagram
  users ||--|| student_profiles : has
  users ||--o{ student_teach_skills : teaches
  users ||--o{ student_learn_skills : learns
  skills ||--o{ student_teach_skills : in
  skills ||--o{ student_learn_skills : in
  users ||--o{ exchange_requests : sends
  users ||--o{ exchange_requests : receives
  skills ||--o{ exchange_requests : offered_wanted
  exchange_requests ||--o{ sessions : schedules
  sessions ||--o{ reviews : receives
  users ||--o{ reviews : writes
  users ||--o{ notifications : gets
  users ||--o{ reports : files
```

## 6. Matching algorithm (rule-based)

For current student A and each other student B:
- `aTeachesWhatBWants = A.teach ∩ B.learn`
- `bTeachesWhatAWants = B.teach ∩ A.learn`
- A match exists only if both sets are non-empty (reciprocal).
- `score = round(100 * (|aTeachesWhatBWants| + |bTeachesWhatAWants|) / (|A.learn| + |B.learn|))`, capped at 100.

## 7. REST API plan

| Module | Endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Students | `GET /api/students`, `GET /api/students/{id}`, `PUT /api/students/{id}` |
| Skills | `GET /api/skills` (search, category, sort, page), `POST/PUT/DELETE /api/skills/{id}` (admin) |
| My skills | `GET /api/my-skills`, `POST /api/my-skills/teach`, `POST /api/my-skills/learn`, `DELETE /api/my-skills/{type}/{id}` |
| Matches | `GET /api/matches` |
| Requests | `POST /api/exchange-requests`, `GET .../received`, `GET .../sent`, `PUT .../{id}/accept`, `/reject`, `/cancel` |
| Sessions | `POST /api/sessions`, `GET /api/sessions?status=`, `PUT /api/sessions/{id}/accept`, `/reject`, `/complete`, `/cancel` |
| Reviews | `POST /api/reviews`, `GET /api/reviews/student/{id}`, `GET /api/reviews/given` |
| Notifications | `GET /api/notifications`, `PUT /api/notifications/{id}/read`, `PUT /api/notifications/read-all` |
| Reports | `POST /api/reports` |
| Admin | `GET /api/admin/dashboard`, `/users`, `PUT /users/{id}/status`, `/reports`, `PUT /reports/{id}` |

Swagger UI: `http://localhost:8080/swagger-ui.html`.

## 8. Folder structure

```
SkillSwap/
├── README.md
├── docs/ARCHITECTURE.md
├── database/schema.sql
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/skillswap/
│       │   ├── SkillSwapApplication.java
│       │   ├── config/  controller/  dto/  entity/  exception/
│       │   ├── mapper/  repository/  security/  service/  util/
│       └── resources/application.properties
└── frontend/
    ├── package.json  vite.config.js  tailwind.config.js  postcss.config.js  index.html
    └── src/
        ├── main.jsx  App.jsx  index.css
        ├── animations/   (variants.js, Reveal.jsx, PageTransition.jsx, AnimatedTabs.jsx)
        ├── assets/  components/  context/  hooks/  layouts/
        ├── pages/   routes/  services/  utils/
```

## 9. Build order (one module per step)

1. Backend: config, entities, repositories, auth + JWT → test in Postman
2. Backend: skills, profiles, matching
3. Backend: requests, sessions, reviews, notifications, admin
4. Frontend: setup, design system, animations kit, layouts, auth pages
5. Frontend: landing page, dashboard, remaining pages
6. Integration, testing, README
