# SkillSwap Frontend

React 18 + Vite + Tailwind 3 + Framer Motion + React Router 6 + Axios.

## Setup
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Environment
Create `.env` (optional):
```
VITE_API_BASE_URL=http://localhost:8080/api
```
Defaults to `http://localhost:8080/api`. Demo logins: `rohan@example.com` / `Password@123`, `admin@skillswap.com` / `Admin@123`.

## Structure
- `src/routes/` route guards (`ProtectedRoute`, `AdminRoute`) and `AppRoutes`
- `src/layouts/DashboardLayout.jsx` sidebar, top bar, page transitions (student and admin)
- `src/pages/` screens (`admin/` for admin pages)
- `src/components/` shared UI (Sidebar, Navbar, cards, badges, skeletons)
- `src/animations/` Reveal, PageTransition, AnimatedTabs, shared variants
- `src/context/` Auth, Notification, Prefs (reduce motion), Toast
- `src/services/` one Axios module per API area (see `docs/API_CONTRACT.md`)
