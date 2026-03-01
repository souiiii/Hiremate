import React from "react";
import {
  LogOut,
  Briefcase,
  LayoutDashboard,
  Building2,
  Clock,
  BarChart2,
  Users,
} from "lucide-react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV_LINKS = {
  STUDENT: [
    { label: "Dashboard", path: "/student" },
    { label: "Upcoming Offers", path: "/student/offers" },
    { label: "Past Placements", path: "/student/past-placements" },
  ],
  RECRUITER: [
    { label: "Dashboard", path: "/recruiter" },
    { label: "Past Placements", path: "/recruiter/past-placements" },
  ],
  ADMIN: [
    { label: "Dashboard", path: "/admin" },
    { label: "Create Offer", path: "/admin/create-offer" },
    { label: "Recruiters", path: "/admin/recruiters" },
    { label: "Statistics", path: "/admin/stats" },
    { label: "Past Placements", path: "/admin/past-placements" },
  ],
};

const Navbar = ({ onLogout }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    onLogout();
    navigate("/login");
  };

  const links = NAV_LINKS[user?.role] || [];

  return (
    <nav
      className="glass-panel"
      style={{
        margin: "24px",
        padding: "14px 24px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        position: "sticky",
        top: "24px",
        zIndex: 50,
        gap: "24px",
      }}
    >
      {/* Brand */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          cursor: "pointer",
          flexShrink: 0,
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
          <h2 style={{ fontSize: "1.15rem", margin: 0, lineHeight: 1.2 }}>
            Placement
          </h2>
          <span
            style={{
              fontSize: "0.7rem",
              color: "var(--text-secondary)",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Portal
          </span>
        </div>
      </div>

      {/* Nav Links */}
      <div
        style={{ display: "flex", alignItems: "center", gap: "4px", flex: 1 }}
      >
        {links.map((link) => {
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              style={{
                padding: "7px 14px",
                borderRadius: "var(--radius-md)",
                fontSize: "0.85rem",
                fontWeight: 500,
                color: isActive
                  ? "var(--accent-primary)"
                  : "var(--text-secondary)",
                background: isActive ? "var(--accent-subtle)" : "transparent",
                transition: "all 0.2s",
                border: `1px solid ${isActive ? "rgba(139,92,246,0.3)" : "transparent"}`,
              }}
            >
              {link.label}
            </Link>
          );
        })}
      </div>

      {/* User Info + Logout */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "16px",
          flexShrink: 0,
        }}
      >
        <div style={{ textAlign: "right" }}>
          <div style={{ fontWeight: 600, fontSize: "0.85rem" }}>
            {user?.fullName || user?.name}
          </div>
          <div
            className="badge badge-primary"
            style={{ marginTop: "2px", fontSize: "0.6rem" }}
          >
            {user?.role}
          </div>
        </div>
        <button
          className="btn-secondary"
          onClick={handleLogout}
          style={{ padding: "8px 14px" }}
        >
          <LogOut size={15} />
          <span style={{ fontSize: "0.85rem" }}>Logout</span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
