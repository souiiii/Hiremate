import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Briefcase, User, Shield, Building2 } from "lucide-react";
import { loginUser } from "../api/auth";

const ROLES = [
  { id: "STUDENT", label: "Student", icon: User },
  { id: "RECRUITER", label: "Recruiter", icon: Building2 },
  { id: "ADMIN", label: "Admin", icon: Shield },
];

const Login = ({ onLogin }) => {
  const [activeRole, setActiveRole] = useState("STUDENT");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await loginUser(email, password, activeRole);
      // store token in localStorage
      localStorage.setItem("token", data.token);
      onLogin(data.user);
      navigate(`/${activeRole.toLowerCase()}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="glass-panel animate-fade-in"
      style={{ width: "100%", maxWidth: "440px", padding: "40px" }}
    >
      <div style={{ textAlign: "center", marginBottom: "32px" }}>
        <div
          style={{
            background: "var(--accent-subtle)",
            width: "64px",
            height: "64px",
            borderRadius: "var(--radius-lg)",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "16px",
            border: "1px solid var(--accent-subtle)",
          }}
        >
          <Briefcase size={32} color="var(--accent-primary)" />
        </div>
        <h1 style={{ marginBottom: "8px", fontSize: "1.75rem" }}>
          Welcome Back
        </h1>
        <p style={{ fontSize: "0.95rem" }}>
          Sign in to access your placement dashboard
        </p>
      </div>

      <div
        style={{
          display: "flex",
          gap: "8px",
          marginBottom: "24px",
          background: "var(--bg-tertiary)",
          padding: "6px",
          borderRadius: "var(--radius-lg)",
        }}
      >
        {ROLES.map((role) => {
          const Icon = role.icon;
          const isActive = activeRole === role.id;
          return (
            <button
              key={role.id}
              onClick={() => setActiveRole(role.id)}
              type="button"
              style={{
                flex: 1,
                padding: "10px 4px",
                borderRadius: "var(--radius-md)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "6px",
                background: isActive ? "var(--bg-secondary)" : "transparent",
                border: `1px solid ${isActive ? "var(--border-hover)" : "transparent"}`,
                color: isActive
                  ? "var(--text-primary)"
                  : "var(--text-secondary)",
                transition: "all 0.2s",
                boxShadow: isActive ? "0 4px 12px rgba(0,0,0,0.1)" : "none",
              }}
            >
              <Icon
                size={20}
                color={isActive ? "var(--accent-primary)" : "currentColor"}
              />
              <span style={{ fontSize: "0.75rem", fontWeight: 600 }}>
                {role.label}
              </span>
            </button>
          );
        })}
      </div>

      {error && (
        <div
          style={{
            padding: "12px",
            background: "var(--danger-subtle)",
            color: "var(--danger)",
            borderRadius: "var(--radius-md)",
            marginBottom: "20px",
            fontSize: "0.9rem",
            border: "1px solid rgba(239, 68, 68, 0.3)",
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleLogin}>
        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input
            type="email"
            className="input-field"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="form-group" style={{ marginBottom: "28px" }}>
          <label className="form-label">Password</label>
          <input
            type="password"
            className="input-field"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary"
          style={{
            width: "100%",
            padding: "14px",
            fontSize: "1rem",
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading
            ? "Signing In..."
            : `Sign In as ${ROLES.find((r) => r.id === activeRole).label}`}
        </button>
      </form>

      {activeRole !== "ADMIN" && (
        <div
          style={{
            marginTop: "24px",
            textAlign: "center",
            fontSize: "0.9rem",
            color: "var(--text-secondary)",
          }}
        >
          Don't have an account?{" "}
          <Link
            to={`/signup?role=${activeRole.toLowerCase()}`}
            style={{ color: "var(--accent-primary)", fontWeight: 600 }}
          >
            Sign up
          </Link>
        </div>
      )}
    </div>
  );
};

export default Login;
