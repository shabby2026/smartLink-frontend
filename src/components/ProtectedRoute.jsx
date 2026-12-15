import { useEffect, useRef } from "react";
import { Navigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { getMe } from "../services/auth";

const ProtectedRoute = ({ children }) => {
  const token = useAuthStore((s) => s.token);
  const updateAccount = useAuthStore((s) => s.updateAccount);
  const fetchedRef = useRef(false);

  // The account object cached in localStorage was captured at login time, so
  // it can go stale whenever we add a new field to it (timezone, locale,
  // status, ...) — a session logged in before that field existed would
  // otherwise never see it until a manual re-login. Refresh it once per
  // session instead of waiting on that.
  useEffect(() => {
    if (!token || fetchedRef.current) return;
    fetchedRef.current = true;
    getMe().then((res) => updateAccount(res.data)).catch(() => {});
  }, [token, updateAccount]);

  if (!token) return <Navigate to="/login" replace />;
  return children;
};

export default ProtectedRoute;
