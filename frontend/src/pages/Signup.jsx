import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Briefcase, User, Building2 } from "lucide-react";
import { registerUser } from "../api/auth";

const ROLES = [
  { id: "STUDENT", label: "Student", icon: User },
  { id: "RECRUITER", label: "Recruiter", icon: Building2 },
];

const BRANCHES = ["CS", "IT", "MECH", "ELEC"];

const Signup = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [activeRole, setActiveRole] = useState("STUDENT");
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    branch: "CS",
    cgpa: "",
    companyName: "",
    companyOfficialEmail: "",
    companyDesc: "",
    companyType: "Product",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const roleParam = params.get("role");
    if (roleParam && roleParam.toUpperCase() === "RECRUITER") {
      setActiveRole("RECRUITER");
    }
  }, [location]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const payload = {
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        role: activeRole,
      };

      if (activeRole === "STUDENT") {
        payload.branch = formData.branch;
        payload.cgpa = parseFloat(formData.cgpa);
        if (isNaN(payload.cgpa) || payload.cgpa < 0 || payload.cgpa > 10) {
          throw new Error("Invalid CGPA. Must be between 0 and 10.");
        }
      } else if (activeRole === "RECRUITER") {
        if (!formData.companyName || !formData.companyOfficialEmail) {
          throw new Error("Company name and official email are required.");
        }
        payload.pendingCompany = {
          name: formData.companyName,
          officialemail: formData.companyOfficialEmail,
          companyDesc: formData.companyDesc,
          companyType: formData.companyType,
        };
      }

      await registerUser(payload);

      setSuccess("Account created successfully! Redirecting to login...");
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="glass-panel animate-fade-in"
      style={{ width: "100%", maxWidth: "500px", padding: "40px" }}
    >
      <div style={{ textAlign: "center", marginBottom: "32px" }}>
        <h1 style={{ marginBottom: "8px", fontSize: "1.75rem" }}>
          Create an Account
        </h1>
        <p style={{ fontSize: "0.95rem" }}>Join the placement portal system</p>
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

      {success && (
        <div
          style={{
            padding: "12px",
            background: "var(--success-subtle)",
            color: "var(--success)",
            borderRadius: "var(--radius-md)",
            marginBottom: "20px",
            fontSize: "0.9rem",
            border: "1px solid rgba(16, 185, 129, 0.3)",
          }}
        >
          {success}
        </div>
      )}

      <form onSubmit={handleSignup}>
        <div className="form-group">
          <label className="form-label">Full Name</label>
          <input
            type="text"
            name="fullName"
            className="input-field"
            placeholder="John Doe"
            value={formData.fullName}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input
            type="email"
            name="email"
            className="input-field"
            placeholder="Enter your email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div
          className="form-group"
          style={{ marginBottom: activeRole === "STUDENT" ? "16px" : "28px" }}
        >
          <label className="form-label">Password</label>
          <input
            type="password"
            name="password"
            className="input-field"
            placeholder="Create a strong password"
            value={formData.password}
            onChange={handleChange}
            required
            minLength={6}
          />
        </div>

        {activeRole === "STUDENT" && (
          <div style={{ display: "flex", gap: "16px", marginBottom: "28px" }}>
            <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
              <label className="form-label">Branch</label>
              <select
                name="branch"
                className="input-field"
                value={formData.branch}
                onChange={handleChange}
                style={{ appearance: "none" }}
              >
                {BRANCHES.map((b) => (
                  <option
                    key={b}
                    value={b}
                    style={{ background: "var(--bg-primary)" }}
                  >
                    {b}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
              <label className="form-label">CGPA</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="10"
                name="cgpa"
                className="input-field"
                placeholder="e.g. 8.5"
                value={formData.cgpa}
                onChange={handleChange}
                required
              />
            </div>
          </div>
        )}

        {activeRole === "RECRUITER" && (
          <>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "16px",
                marginBottom: "16px",
              }}
            >
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Company Name *</label>
                <input
                  type="text"
                  name="companyName"
                  className="input-field"
                  placeholder="Acme Corp"
                  value={formData.companyName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Company Type</label>
                <select
                  name="companyType"
                  className="input-field"
                  value={formData.companyType}
                  onChange={handleChange}
                  style={{ appearance: "none" }}
                >
                  {["Product", "Service", "Startup", "MNC", "Other"].map(
                    (t) => (
                      <option
                        key={t}
                        value={t}
                        style={{ background: "var(--bg-primary)" }}
                      >
                        {t}
                      </option>
                    ),
                  )}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Official Email *</label>
              <input
                type="email"
                name="companyOfficialEmail"
                className="input-field"
                placeholder="contact@acmecorp.com"
                value={formData.companyOfficialEmail}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: "24px" }}>
              <label className="form-label">Company Description</label>
              <textarea
                name="companyDesc"
                className="input-field"
                placeholder="Brief description of the company..."
                value={formData.companyDesc}
                onChange={handleChange}
                rows={2}
              />
            </div>

            <div
              style={{
                padding: "16px",
                background: "var(--bg-tertiary)",
                borderRadius: "var(--radius-md)",
                marginBottom: "24px",
                fontSize: "0.85rem",
                color: "var(--text-secondary)",
              }}
            >
              <Building2
                size={16}
                style={{ marginBottom: "8px", color: "var(--accent-primary)" }}
              />
              <p>
                Note: Recruiter accounts require administrator approval before
                you can access the dashboard and manage your company's drives.
                The company will be mapped or created by the admin upon
                approval.
              </p>
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={loading || !!success}
          className="btn-primary"
          style={{
            width: "100%",
            padding: "14px",
            fontSize: "1rem",
            opacity: loading || success ? 0.7 : 1,
          }}
        >
          {loading ? "Creating Account..." : `Sign Up`}
        </button>
      </form>

      <div
        style={{
          marginTop: "24px",
          textAlign: "center",
          fontSize: "0.9rem",
          color: "var(--text-secondary)",
        }}
      >
        Already have an account?{" "}
        <Link
          to={`/login`}
          style={{ color: "var(--accent-primary)", fontWeight: 600 }}
        >
          Sign in
        </Link>
      </div>
    </div>
  );
};

export default Signup;
