import { useEffect, useRef } from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { getMe } from "../services/auth";

const SuperAdminRoute = ({ children }) => {
  const token = useAuthStore((s) => s.token);
  const account = useAuthStore((s) => s.account);
  const updateAccount = useAuthStore((s) => s.updateAccount);
  const fetchedRef = useRef(false);

  // Same self-heal as ProtectedRoute — this route can be the first one hit
  // in a session (direct nav to /admin/users), so it needs its own refresh
  // rather than relying on ProtectedRoute having already run.
  useEffect(() => {
    if (!token || fetchedRef.current) return;
    fetchedRef.current = true;
    getMe().then((res) => updateAccount(res.data)).catch(() => {});
  }, [token, updateAccount]);

  if (!token) return <Navigate to="/login" replace />;
  if (account?.role !== "SUPERADMIN") return <Navigate to="/dashboard" replace />;
  return children;
};

export default SuperAdminRoute;
