import { AnimatePresence } from 'framer-motion';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from './ProtectedRoute.jsx';
import AdminRoute from './AdminRoute.jsx';
import DashboardLayout from '../layouts/DashboardLayout.jsx';

import Landing from '../pages/Landing.jsx';
import Login from '../pages/Login.jsx';
import Register from '../pages/Register.jsx';
import Dashboard from '../pages/Dashboard.jsx';
import StudentProfile from '../pages/StudentProfile.jsx';
import EditProfile from '../pages/EditProfile.jsx';
import MySkills from '../pages/MySkills.jsx';
import BrowseSkills from '../pages/BrowseSkills.jsx';
import SkillMatches from '../pages/SkillMatches.jsx';
import ExchangeRequests from '../pages/ExchangeRequests.jsx';
import Sessions from '../pages/Sessions.jsx';
import Notifications from '../pages/Notifications.jsx';
import Reviews from '../pages/Reviews.jsx';
import Settings from '../pages/Settings.jsx';
import AdminDashboard from '../pages/AdminDashboard.jsx';
import AdminUsers from '../pages/admin/AdminUsers.jsx';
import AdminSkills from '../pages/admin/AdminSkills.jsx';
import AdminRequests from '../pages/admin/AdminRequests.jsx';
import AdminSessions from '../pages/admin/AdminSessions.jsx';
import AdminReports from '../pages/admin/AdminReports.jsx';

function ProfileRedirect() {
  const { user } = useAuth();
  return user ? <Navigate to={`/students/${user.id}`} replace /> : null;
}

export default function AppRoutes() {
  const location = useLocation();
  const p = location.pathname;
  // Layout routes keep one key so the sidebar persists; the page inside animates in DashboardLayout.
  const key = p.startsWith('/admin') ? 'admin' : ['/', '/login', '/register'].includes(p) ? p : 'app';

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={key}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<ProfileRedirect />} />
          <Route path="/students/:id" element={<StudentProfile />} />
          <Route path="/profile/edit" element={<EditProfile />} />
          <Route path="/my-skills" element={<MySkills />} />
          <Route path="/browse" element={<BrowseSkills />} />
          <Route path="/matches" element={<SkillMatches />} />
          <Route path="/requests" element={<ExchangeRequests />} />
          <Route path="/sessions" element={<Sessions />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        <Route element={<AdminRoute><DashboardLayout admin /></AdminRoute>}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/skills" element={<AdminSkills />} />
          <Route path="/admin/requests" element={<AdminRequests />} />
          <Route path="/admin/sessions" element={<AdminSessions />} />
          <Route path="/admin/reports" element={<AdminReports />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}
