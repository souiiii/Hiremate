import React, { useEffect, useState } from "react";
import { apiFetch } from "../../api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Briefcase, Building, ChevronRight, CheckCircle2 } from "lucide-react";

const StudentDashboard = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    apiFetch("/applications/my")
      .then(setApplications)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const getStatusBadge = (app) => {
    if (!app.roundOutcomes || app.roundOutcomes.length === 0) {
      return <span className="badge badge-warning">Applied</span>;
    }
    const outcomes = app.roundOutcomes;
    const hasFailed = outcomes.some((o) => o.status === "failed");
    if (hasFailed)
      return <span className="badge badge-danger">Not Selected</span>;
    const pending = outcomes.some((o) => o.status === "pending");
    if (pending)
      return <span className="badge badge-warning">In Progress</span>;
    return <span className="badge badge-success">Passed Rounds</span>;
  };

  if (loading)
    return (
      <div
        style={{
          padding: "40px",
          textAlign: "center",
          color: "var(--text-secondary)",
        }}
      >
        Loading applications...
      </div>
    );

  return (
    <div className="animate-fade-in" style={{ display: "grid", gap: "24px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <h1 style={{ fontSize: "1.8rem", marginBottom: "4px" }}>
            Welcome, {user?.fullName}
          </h1>
          <p>
            Track your placement applications · {user?.branch} · CGPA{" "}
            {user?.cgpa}
          </p>
        </div>
        <div style={{ display: "flex", gap: "12px" }}>
          {user?.placedOfferId && (
            <span
              className="badge badge-success"
              style={{ padding: "10px 16px", fontSize: "0.85rem" }}
            >
              <CheckCircle2 size={14} style={{ marginRight: "6px" }} />
              Placed!
            </span>
          )}
          {!user?.placedOfferId && (
            <button
              className="btn-primary"
              onClick={() => navigate("/student/offers")}
            >
              <Briefcase size={16} />
              Browse Offers
            </button>
          )}
        </div>
      </div>

      {/* Stats Row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "16px",
        }}
      >
        {[
          {
            label: "Total Applied",
            value: applications.length,
            color: "var(--text-primary)",
          },
          {
            label: "In Progress",
            value: applications.filter(
              (a) => !a.roundOutcomes?.some((o) => o.status === "failed"),
            ).length,
            color: "var(--warning)",
          },
        ].map((s, i) => (
          <div key={i} className="glass-panel" style={{ padding: "20px 24px" }}>
            <div style={{ fontSize: "2rem", fontWeight: 700, color: s.color }}>
              {s.value}
            </div>
            <div
              style={{
                fontSize: "0.85rem",
                color: "var(--text-secondary)",
                marginTop: "4px",
              }}
            >
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {/* Applications List */}
      <div className="glass-panel" style={{ padding: "24px" }}>
        <h3 style={{ fontSize: "1.1rem", marginBottom: "20px" }}>
          My Applications
        </h3>
        {applications.length === 0 ? (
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
            <p>No applications yet. Browse upcoming offers to apply.</p>
          </div>
        ) : (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "10px" }}
          >
            {applications.map((app) => (
              <div
                key={app._id}
                onClick={() =>
                  navigate(`/student/dashboard/${app.offerId?._id}`)
                }
                style={{
                  background: "var(--bg-tertiary)",
                  border: "1px solid var(--border-color)",
                  borderRadius: "var(--radius-md)",
                  padding: "16px 20px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
                className="row-hover"
              >
                <div
                  style={{ display: "flex", alignItems: "center", gap: "14px" }}
                >
                  <div
                    style={{
                      background: "var(--bg-secondary)",
                      width: "44px",
                      height: "44px",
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
                    <h4 style={{ fontSize: "0.95rem", marginBottom: "2px" }}>
                      {app.offerId?.DriveName}
                    </h4>
                    <div
                      style={{
                        fontSize: "0.82rem",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {app.offerId?.companyId?.name} · {app.roleId?.roleName}
                    </div>
                  </div>
                </div>
                <div
                  style={{ display: "flex", alignItems: "center", gap: "16px" }}
                >
                  {getStatusBadge(app)}
                  <ChevronRight size={18} color="var(--text-secondary)" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style>{`.row-hover:hover { background: var(--bg-secondary) !important; border-color: var(--border-hover) !important; }`}</style>
    </div>
  );
};

export default StudentDashboard;
