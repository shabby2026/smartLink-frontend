import { useState } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../services/auth";
import { IconCheck } from "../components/icons";
import Banner from "../components/Banner";
import "./Auth.css";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await forgotPassword(email);
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong.");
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

        {sent ? (
          <>
            <div className="success-icon"><IconCheck size={20} /></div>
            <h1 className="auth-title">Check your email</h1>
            <p className="auth-sub">
              If an account exists for <strong>{email}</strong>, a reset link has been sent. It expires in 30 minutes.
            </p>
            <p className="auth-foot">
              <Link className="link-accent" to="/login">&larr; Back to login</Link>
            </p>
          </>
        ) : (
          <>
            <h1 className="auth-title">Reset your password</h1>
            <p className="auth-sub">Enter your email and we'll send you a reset link</p>

            {error && <Banner type="error" onDismiss={() => setError("")}>{error}</Banner>}

            <form onSubmit={handleSubmit}>
              <div className="field">
                <label>Email address</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
              </div>
              <button className="btn-primary btn-full" type="submit" disabled={loading}>
                {loading ? "Sending..." : "Send Reset Link"}
              </button>
            </form>
            <p className="auth-foot">
              <Link className="link-accent" to="/login">&larr; Back to login</Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
