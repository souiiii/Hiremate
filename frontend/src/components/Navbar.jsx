import React from "react";
import { LogOut, Briefcase } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Navbar = ({ user, onLogout }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    onLogout();
    navigate("/login");
  };

  return (
    <nav
      className="glass-panel"
      style={{
        margin: "24px",
        padding: "16px 24px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        position: "sticky",
        top: "24px",
        zIndex: 50,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          cursor: "pointer",
        }}
        onClick={() => navigate("/")}
      >
        <div
          style={{
            background: "var(--accent-primary)",
            padding: "8px",
            borderRadius: "var(--radius-md)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Briefcase size={20} color="white" />
        </div>
        <div>
          <h2 style={{ fontSize: "1.25rem", margin: 0, lineHeight: 1.2 }}>
            Placement
          </h2>
          <span
            style={{
              fontSize: "0.75rem",
              color: "var(--text-secondary)",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Portal System
          </span>
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "24px" }}>
        <div
          style={{
            textAlign: "right",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
          }}
        >
          <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{user.name}</div>
          <div
            className="badge badge-primary"
            style={{ marginTop: "2px", fontSize: "0.65rem" }}
          >
            {user.role}
          </div>
        </div>

        <button
          className="btn-secondary"
          onClick={handleLogout}
          style={{ padding: "8px 16px" }}
        >
          <LogOut size={16} />
          <span style={{ fontSize: "0.9rem" }}>Logout</span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
