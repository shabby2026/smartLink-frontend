import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { login } from "../services/auth";
import { useAuthStore } from "../store/authStore";
import { useToast } from "../components/toast/ToastProvider";
import Banner from "../components/Banner";
import "./Auth.css";

const Login = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await login({ email, password });
      setAuth(res.data);
      toast.success(`Welcome back, ${res.data.account.name}.`);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to log in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="brand">
            <span className="brand-badge">SL</span>SmartLink<span className="dim">| App</span>
          </div>
        </div>
        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-sub">Log in to manage your links and analytics</p>

        {error && <Banner type="error" onDismiss={() => setError("")}>{error}</Banner>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Email address</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <div className="field-row-between">
            <span></span>
            <Link className="link-accent" to="/forgot-password">
              Forgot password?
            </Link>
          </div>
          <button className="btn-primary btn-full" type="submit" disabled={loading}>
            {loading ? "Logging in..." : "Log In"}
          </button>
        </form>
        <p className="auth-foot">
          Accounts are created by your SuperAdmin.
        </p>
      </div>
    </div>
  );
};

export default Login;
