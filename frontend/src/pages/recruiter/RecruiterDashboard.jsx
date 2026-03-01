import React from "react";
import {
  Users,
  FileText,
  CheckCircle2,
  ChevronRight,
  BarChart,
} from "lucide-react";

const MOCK_DRIVES = [
  {
    id: 1,
    name: "Google Software Engineering India",
    roles: 2,
    totalApplicants: 140,
    currentRound: "Technical Interview",
    status: "active",
  },
  {
    id: 2,
    name: "Google APM Associate",
    roles: 1,
    totalApplicants: 85,
    currentRound: "HR Round",
    status: "active",
  },
];

const RecruiterDashboard = () => {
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
            Company Dashboard
          </h1>
          <p>Manage your placement drives and active rounds</p>
        </div>
      </div>

      {/* Bento Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "20px",
        }}
      >
        {/* Quick Actions / Stats */}
        <div
          className="glass-panel"
          style={{
            padding: "24px",
            display: "flex",
            alignItems: "center",
            gap: "20px",
          }}
        >
          <div
            style={{
              background: "var(--accent-subtle)",
              padding: "16px",
              borderRadius: "var(--radius-md)",
            }}
          >
            <Users size={32} color="var(--accent-primary)" />
          </div>
          <div>
            <div style={{ fontSize: "2rem", fontWeight: 700 }}>225</div>
            <div style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
              Total Candidates Assigned
            </div>
          </div>
        </div>

        <div
          className="glass-panel"
          style={{
            padding: "24px",
            display: "flex",
            alignItems: "center",
            gap: "20px",
          }}
        >
          <div
            style={{
              background: "var(--success-subtle)",
              padding: "16px",
              borderRadius: "var(--radius-md)",
            }}
          >
            <CheckCircle2 size={32} color="var(--success)" />
          </div>
          <div>
            <div style={{ fontSize: "2rem", fontWeight: 700 }}>12</div>
            <div style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
              Candidates Selected
            </div>
          </div>
        </div>

        {/* Active Drives */}
        <div
          className="glass-panel"
          style={{ padding: "24px", gridColumn: "1 / -1" }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "20px",
            }}
          >
            <h3 style={{ fontSize: "1.2rem" }}>Active Placement Drives</h3>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "16px",
            }}
          >
            {MOCK_DRIVES.map((drive) => (
              <div
                key={drive.id}
                style={{
                  background: "var(--bg-tertiary)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "var(--radius-md)",
                  padding: "20px",
                  transition: "all 0.2s",
                  cursor: "pointer",
                }}
                className="card-hover"
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: "16px",
                  }}
                >
                  <div className="badge badge-success">Active</div>
                  <ChevronRight size={20} color="var(--text-secondary)" />
                </div>

                <h4 style={{ fontSize: "1.1rem", marginBottom: "8px" }}>
                  {drive.name}
                </h4>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                    marginBottom: "20px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "0.85rem",
                    }}
                  >
                    <span style={{ color: "var(--text-secondary)" }}>
                      Roles:
                    </span>
                    <span>{drive.roles}</span>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: "0.85rem",
                    }}
                  >
                    <span style={{ color: "var(--text-secondary)" }}>
                      Total Applicants:
                    </span>
                    <span>{drive.totalApplicants}</span>
                  </div>
                </div>

                <div
                  style={{
                    background: "var(--bg-secondary)",
                    padding: "12px",
                    borderRadius: "var(--radius-sm)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <div
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--text-secondary)",
                    }}
                  >
                    Current Round
                  </div>
                  <div
                    style={{
                      fontSize: "0.85rem",
                      fontWeight: 600,
                      color: "var(--text-accent)",
                    }}
                  >
                    {drive.currentRound}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        .card-hover:hover {
          background: var(--bg-secondary) !important;
          border-color: var(--accent-primary) !important;
          transform: translateY(-4px);
          box-shadow: var(--shadow-glow);
        }
      `}</style>
    </div>
  );
};

export default RecruiterDashboard;
