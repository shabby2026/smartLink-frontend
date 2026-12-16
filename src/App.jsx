import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import SuperAdminRoute from "./components/SuperAdminRoute";
import { ToastProvider } from "./components/toast/ToastProvider";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import Links from "./pages/Links";
import CreateLink from "./pages/CreateLink";
import LinkDetail from "./pages/LinkDetail";
import LinkAnalytics from "./pages/LinkAnalytics";
import Users from "./pages/Users";
import Countries from "./pages/Countries";
import Settings from "./pages/Settings";
import Analytics from "./pages/Analytics";
import Archive from "./pages/Archive";

function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/links" element={<ProtectedRoute><Links /></ProtectedRoute>} />
          <Route path="/links/new" element={<ProtectedRoute><CreateLink /></ProtectedRoute>} />
          <Route path="/links/:id" element={<ProtectedRoute><LinkDetail /></ProtectedRoute>} />
          <Route path="/links/analytics/:id" element={<ProtectedRoute><LinkAnalytics /></ProtectedRoute>} />
          <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
          <Route path="/archive" element={<ProtectedRoute><Archive /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
          <Route path="/admin/users" element={<SuperAdminRoute><Users /></SuperAdminRoute>} />
          <Route path="/admin/countries" element={<SuperAdminRoute><Countries /></SuperAdminRoute>} />

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;
