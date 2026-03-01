import React from "react";
import {
  Briefcase,
  Building,
  ChevronRight,
  CheckCircle2,
  Clock,
} from "lucide-react";

const MOCK_APPLICATIONS = [
  {
    id: 1,
    company: "Google",
    role: "Software Engineer",
    status: "pending",
    round: "Technical Interview",
    date: "Oct 24, 2026",
  },
  {
    id: 2,
    company: "Microsoft",
    role: "Frontend Developer",
    status: "passed",
    round: "Final HR",
    date: "Oct 12, 2026",
  },
  {
    id: 3,
    company: "Stripe",
    role: "Backend Engineer",
    status: "failed",
    round: "Online Assessment",
    date: "Sep 30, 2026",
  },
];

const StudentDashboard = () => {
  return (
    <div className="animate-fade-in" style={{ display: "grid", gap: "24px" }}>
      {/* Header section */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <h1 style={{ fontSize: "1.8rem", marginBottom: "4px" }}>
            Your Applications
          </h1>
          <p>Track your ongoing placement progress</p>
        </div>
        <button className="btn-primary">
          <Briefcase size={18} />
          Browse Upcoming Offers
        </button>
      </div>

      {/* Bento Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "20px",
        }}
      >
        {/* Stats Card */}
        <div
          className="glass-panel"
          style={{
            padding: "24px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <h3
            style={{
              fontSize: "1.1rem",
              color: "var(--text-secondary)",
              marginBottom: "16px",
            }}
          >
            Application Overview
          </h3>
          <div style={{ display: "flex", gap: "24px" }}>
            <div>
              <div
                style={{
                  fontSize: "2.5rem",
                  fontWeight: 700,
                  color: "var(--text-primary)",
                }}
              >
                3
              </div>
              <div
                style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}
              >
                Total Applied
              </div>
            </div>
            <div>
              <div
                style={{
                  fontSize: "2.5rem",
                  fontWeight: 700,
                  color: "var(--warning)",
                }}
              >
                1
              </div>
              <div
                style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}
              >
                In Progress
              </div>
            </div>
            <div>
              <div
                style={{
                  fontSize: "2.5rem",
                  fontWeight: 700,
                  color: "var(--success)",
                }}
              >
                1
              </div>
              <div
                style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}
              >
                Selected
              </div>
            </div>
          </div>
        </div>

        {/* Active Applications list */}
        <div
          className="glass-panel"
          style={{ padding: "24px", gridColumn: "1 / -1" }}
        >
          <h3 style={{ fontSize: "1.2rem", marginBottom: "20px" }}>
            Recent Activity
          </h3>

          <div
            style={{ display: "flex", flexDirection: "column", gap: "12px" }}
          >
            {MOCK_APPLICATIONS.map((app) => (
              <div
                key={app.id}
                style={{
                  background: "var(--bg-tertiary)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "var(--radius-md)",
                  padding: "16px 20px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  transition: "all 0.2s",
                  cursor: "pointer",
                }}
                className="row-hover"
              >
                <div
                  style={{ display: "flex", alignItems: "center", gap: "16px" }}
                >
                  <div
                    style={{
                      background: "var(--bg-secondary)",
                      width: "48px",
                      height: "48px",
                      borderRadius: "var(--radius-md)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      border: "1px solid var(--border-hover)",
                    }}
                  >
                    <Building size={20} color="var(--accent-primary)" />
                  </div>
                  <div>
                    <h4 style={{ fontSize: "1.05rem", marginBottom: "2px" }}>
                      {app.role}
                    </h4>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        fontSize: "0.85rem",
                        color: "var(--text-secondary)",
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 600,
                          color: "var(--text-primary)",
                        }}
                      >
                        {app.company}
                      </span>
                      <span>•</span>
                      <span>{app.date}</span>
                    </div>
                  </div>
                </div>

                <div
                  style={{ display: "flex", alignItems: "center", gap: "24px" }}
                >
                  <div style={{ textAlign: "right" }}>
                    <div
                      style={{
                        fontSize: "0.85rem",
                        color: "var(--text-secondary)",
                        marginBottom: "4px",
                      }}
                    >
                      Current State
                    </div>
                    {app.status === "passed" && (
                      <span className="badge badge-success">
                        <CheckCircle2
                          size={12}
                          style={{ marginRight: "4px" }}
                        />{" "}
                        Selected
                      </span>
                    )}
                    {app.status === "pending" && (
                      <span className="badge badge-warning">
                        <Clock size={12} style={{ marginRight: "4px" }} />{" "}
                        {app.round}
                      </span>
                    )}
                    {app.status === "failed" && (
                      <span className="badge badge-danger">Rejected</span>
                    )}
                  </div>
                  <ChevronRight size={20} color="var(--text-secondary)" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .row-hover:hover {
          background: var(--bg-secondary) !important;
          border-color: var(--border-hover) !important;
          transform: translateX(4px);
        }
      `}</style>
    </div>
  );
};

export default StudentDashboard;
