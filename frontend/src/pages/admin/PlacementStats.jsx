import React, { useEffect, useState } from "react";
import { apiFetch } from "../../api";
import {
  TrendingUp,
  Users,
  Building2,
  ShieldAlert,
  Award,
  FileText,
} from "lucide-react";

// For chart parsing (simple visualization)
const PlacementStats = () => {
  const [stats, setStats] = useState(null);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([apiFetch("/admin/stats"), apiFetch("/admin/companies")])
      .then(([statsRes, compRes]) => {
        setStats(statsRes);
        setCompanies(compRes);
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
        Crunching numbers...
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

  const totalOffers = stats.totalOffers || 1; // avoid /0
  const placementRate = Math.round(
    (stats.placedStudents / Math.max(stats.totalApplications, 1)) * 100,
  );
  const driveCompletionRate = Math.round(
    (stats.closedOffers / totalOffers) * 100,
  );

  return (
    <div
      className="animate-fade-in"
      style={{
        display: "grid",
        gap: "24px",
        maxWidth: "1000px",
        margin: "0 auto",
      }}
    >
      <div>
        <h1 style={{ fontSize: "1.8rem", marginBottom: "4px" }}>
          Analytics & Reports
        </h1>
        <p>
          Current academic year placement statistics and global system trends.
        </p>
      </div>

      {/* KPI Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "20px",
        }}
      >
        <div className="glass-panel" style={{ padding: "24px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "16px",
            }}
          >
            <Award size={24} color="var(--success)" />
            <div className="badge badge-success">Top Metric</div>
          </div>
          <div style={{ fontSize: "2.4rem", fontWeight: 700, lineHeight: 1 }}>
            {stats.placedStudents}
          </div>
          <div
            style={{
              color: "var(--text-secondary)",
              marginTop: "8px",
              fontSize: "0.95rem",
            }}
          >
            Total Placed Students
          </div>
        </div>

        <div className="glass-panel" style={{ padding: "24px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "16px",
            }}
          >
            <FileText size={24} color="var(--accent-primary)" />
            <div className="badge badge-primary">
              {placementRate}% Selection Rate
            </div>
          </div>
          <div style={{ fontSize: "2.4rem", fontWeight: 700, lineHeight: 1 }}>
            {stats.totalApplications}
          </div>
          <div
            style={{
              color: "var(--text-secondary)",
              marginTop: "8px",
              fontSize: "0.95rem",
            }}
          >
            Total Applications Submitted
          </div>
        </div>

        <div className="glass-panel" style={{ padding: "24px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: "16px",
            }}
          >
            <Building2 size={24} color="var(--warning)" />
            <div className="badge badge-warning">
              {companies.length} Partners
            </div>
          </div>
          <div style={{ fontSize: "2.4rem", fontWeight: 700, lineHeight: 1 }}>
            {stats.totalOffers}
          </div>
          <div
            style={{
              color: "var(--text-secondary)",
              marginTop: "8px",
              fontSize: "0.95rem",
            }}
          >
            Placement Drives Hosted
          </div>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
          gap: "24px",
        }}
      >
        {/* Progress bars / Analytics */}
        <div className="glass-panel" style={{ padding: "24px" }}>
          <h3
            style={{
              fontSize: "1.2rem",
              marginBottom: "24px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <TrendingUp size={20} color="var(--accent-primary)" />
            Drive Completion Status
          </h3>

          <div style={{ marginBottom: "24px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "8px",
                fontSize: "0.9rem",
              }}
            >
              <span>Closed / Finished Drives</span>
              <span style={{ fontWeight: 600 }}>{stats.closedOffers}</span>
            </div>
            <div
              style={{
                height: "8px",
                background: "var(--bg-tertiary)",
                borderRadius: "4px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${driveCompletionRate}%`,
                  background: "var(--success)",
                  transition: "width 1s ease-in-out",
                }}
              ></div>
            </div>
          </div>

          <div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "8px",
                fontSize: "0.9rem",
              }}
            >
              <span>Active / Ongoing Drives</span>
              <span style={{ fontWeight: 600 }}>{stats.openOffers}</span>
            </div>
            <div
              style={{
                height: "8px",
                background: "var(--bg-tertiary)",
                borderRadius: "4px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${100 - driveCompletionRate}%`,
                  background: "var(--warning)",
                  transition: "width 1s ease-in-out",
                }}
              ></div>
            </div>
          </div>
        </div>

        {/* Onboarded companies quick list */}
        <div
          className="glass-panel"
          style={{ padding: "24px", maxHeight: "300px", overflowY: "auto" }}
        >
          <h3
            style={{
              fontSize: "1.2rem",
              marginBottom: "20px",
              display: "flex",
              alignItems: "center",
              gap: "8px",
            }}
          >
            <ShieldAlert size={20} color="var(--text-secondary)" />
            Registered Partners
          </h3>
          <div style={{ display: "grid", gap: "12px" }}>
            {companies.slice(0, 5).map((c) => (
              <div
                key={c._id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "12px 16px",
                  background: "var(--bg-tertiary)",
                  borderRadius: "var(--radius-md)",
                }}
              >
                <div>
                  <div style={{ fontWeight: 500, fontSize: "0.95rem" }}>
                    {c.name}
                  </div>
                  <div
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--text-secondary)",
                    }}
                  >
                    {c.companyType}
                  </div>
                </div>
              </div>
            ))}
          </div>
          {companies.length > 5 && (
            <div
              style={{
                textAlign: "center",
                padding: "16px 0",
                fontSize: "0.85rem",
                color: "var(--accent-primary)",
                cursor: "pointer",
              }}
            >
              View all {companies.length} companies
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PlacementStats;
