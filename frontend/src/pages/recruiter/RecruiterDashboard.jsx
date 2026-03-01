import React, { useEffect, useState } from "react";
import { apiFetch } from "../../api";
import { Users, CheckCircle2, ChevronRight, Briefcase } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const RecruiterDashboard = () => {
  const { user } = useAuth();
  const [drives, setDrives] = useState([]);
  const [stats, setStats] = useState({ totalAssigned: 0, selected: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch active offers mapped to this company
    apiFetch("/offers/recruiter")
      .then(async (offersParams) => {
        setDrives(offersParams);

        // Also fetch past placements to count total selected
        try {
          const past = await apiFetch("/results/past-placements");
          const totalSelected = past.reduce(
            (sum, offer) => sum + (offer.selectedCount || 0),
            0,
          );
          const totalApps = offersParams.reduce(
            (sum, o) => sum + (o.totalApplicants || 0),
            0,
          );

          setStats({ totalAssigned: totalApps, selected: totalSelected });
        } catch (e) {
          console.error("Error fetching stats", e);
        }
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div
        style={{
          padding: "40px",
          textAlign: "center",
          color: "var(--text-secondary)",
        }}
      >
        Loading dashboard...
      </div>
    );
  if (error)
    return (
      <div
        style={{ padding: "40px", textAlign: "center", color: "var(--danger)" }}
      >
        {error}
      </div>
    );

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
          <p>
            Manage your placement drives and active rounds ·{" "}
            {user?.companyId?.name || "Company"}
          </p>
        </div>
      </div>

      {/* Stats Bento */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "20px",
        }}
      >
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
            <div style={{ fontSize: "2rem", fontWeight: 700 }}>
              {stats.totalAssigned}
            </div>
            <div style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
              Active Candidates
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
            <div style={{ fontSize: "2rem", fontWeight: 700 }}>
              {stats.selected}
            </div>
            <div style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
              Total Candidates Hired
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

          {drives.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "40px 0",
                color: "var(--text-secondary)",
              }}
            >
              <Briefcase
                size={40}
                style={{ opacity: 0.3, marginBottom: "16px" }}
              />
              <p>No active placement drives found for your company.</p>
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
                gap: "16px",
              }}
            >
              {drives.map((drive) => (
                <div
                  key={drive._id}
                  onClick={() => navigate(`/recruiter/offer/${drive._id}`)}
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
                    {drive.DriveName}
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
                      <span>{drive.rolesCount || 0}</span>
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
                      <span>{drive.totalApplicants || 0}</span>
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
                      {drive.currentRound
                        ? `${drive.currentRound.roundName}`
                        : "Setup Pending"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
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
