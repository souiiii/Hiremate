import React from "react";
import { Plus, Users, ShieldAlert, Building2, TrendingUp } from "lucide-react";

const MOCK_STATS = [
  {
    label: "Total Students",
    value: "450",
    icon: Users,
    color: "var(--accent-primary)",
    bg: "var(--accent-subtle)",
  },
  {
    label: "Active Offers",
    value: "18",
    icon: Building2,
    color: "var(--warning)",
    bg: "var(--warning-subtle)",
  },
  {
    label: "Pending Recruiters",
    value: "3",
    icon: ShieldAlert,
    color: "var(--danger)",
    bg: "var(--danger-subtle)",
  },
  {
    label: "Placed Students",
    value: "134",
    icon: TrendingUp,
    color: "var(--success)",
    bg: "var(--success-subtle)",
  },
];

const AdminDashboard = () => {
  return (
    <div className="animate-fade-in" style={{ display: "grid", gap: "24px" }}>
      {/* Header section */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
        }}
      >
        <div>
          <h1 style={{ fontSize: "1.8rem", marginBottom: "4px" }}>
            System Administrator
          </h1>
          <p>Global oversight and placement management</p>
        </div>
        <div style={{ display: "flex", gap: "12px" }}>
          <button className="btn-secondary">Manage Recruiters</button>
          <button className="btn-primary">
            <Plus size={18} />
            Create Offer
          </button>
        </div>
      </div>

      {/* Stats Bento */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "20px",
        }}
      >
        {MOCK_STATS.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div
              key={i}
              className="glass-panel"
              style={{
                padding: "24px",
                display: "flex",
                alignItems: "center",
                gap: "16px",
              }}
            >
              <div
                style={{
                  background: stat.bg,
                  width: "56px",
                  height: "56px",
                  borderRadius: "var(--radius-md)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon size={24} color={stat.color} />
              </div>
              <div>
                <div
                  style={{
                    fontSize: "1.8rem",
                    fontWeight: 700,
                    lineHeight: 1.1,
                  }}
                >
                  {stat.value}
                </div>
                <div
                  style={{
                    fontSize: "0.85rem",
                    color: "var(--text-secondary)",
                  }}
                >
                  {stat.label}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Grid Split */}
      <div
        style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "24px" }}
      >
        {/* Recent Offers List */}
        <div className="glass-panel" style={{ padding: "24px" }}>
          <h3 style={{ fontSize: "1.2rem", marginBottom: "20px" }}>
            Global Offers Overview
          </h3>

          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              textAlign: "left",
            }}
          >
            <thead>
              <tr
                style={{
                  borderBottom: "1px solid var(--border-color)",
                  color: "var(--text-secondary)",
                  fontSize: "0.85rem",
                }}
              >
                <th style={{ paddingBottom: "12px", fontWeight: 500 }}>
                  Company
                </th>
                <th style={{ paddingBottom: "12px", fontWeight: 500 }}>
                  Roles
                </th>
                <th style={{ paddingBottom: "12px", fontWeight: 500 }}>
                  Deadline
                </th>
                <th style={{ paddingBottom: "12px", fontWeight: 500 }}>
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                {
                  company: "Google",
                  roles: 2,
                  deadline: "Oct 15, 2026",
                  status: "Active",
                },
                {
                  company: "Microsoft",
                  roles: 1,
                  deadline: "Oct 02, 2026",
                  status: "Closed",
                },
                {
                  company: "Amazon",
                  roles: 4,
                  deadline: "Nov 01, 2026",
                  status: "Draft",
                },
              ].map((offer, i) => (
                <tr
                  key={i}
                  style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
                >
                  <td style={{ padding: "16px 0", fontWeight: 500 }}>
                    {offer.company}
                  </td>
                  <td
                    style={{
                      padding: "16px 0",
                      color: "var(--text-secondary)",
                    }}
                  >
                    {offer.roles}
                  </td>
                  <td
                    style={{
                      padding: "16px 0",
                      color: "var(--text-secondary)",
                    }}
                  >
                    {offer.deadline}
                  </td>
                  <td style={{ padding: "16px 0" }}>
                    <span
                      className={`badge ${offer.status === "Active" ? "badge-success" : offer.status === "Closed" ? "badge-primary" : "badge-warning"}`}
                    >
                      {offer.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Quick Review Sidebar */}
        <div className="glass-panel" style={{ padding: "24px" }}>
          <h3 style={{ fontSize: "1.2rem", marginBottom: "20px" }}>
            Recruiter Requests
          </h3>
          <div
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          >
            {[1, 2].map((i) => (
              <div
                key={i}
                style={{
                  background: "var(--bg-tertiary)",
                  padding: "16px",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--warning-subtle)",
                }}
              >
                <div
                  style={{
                    fontSize: "0.9rem",
                    fontWeight: 600,
                    marginBottom: "4px",
                  }}
                >
                  Jane Doe @ Stripe
                </div>
                <div
                  style={{
                    fontSize: "0.8rem",
                    color: "var(--text-secondary)",
                    marginBottom: "12px",
                  }}
                >
                  Requested exactly 12 hours ago
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    className="btn-primary"
                    style={{ padding: "6px 12px", fontSize: "0.8rem", flex: 1 }}
                  >
                    Approve
                  </button>
                  <button
                    className="btn-secondary"
                    style={{
                      padding: "6px 12px",
                      fontSize: "0.8rem",
                      flex: 1,
                      borderColor: "var(--danger-subtle)",
                    }}
                  >
                    Deny
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
