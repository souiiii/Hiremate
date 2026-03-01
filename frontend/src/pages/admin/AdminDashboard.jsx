import React, { useEffect, useState } from "react";
import { apiFetch } from "../../api";
import {
  Plus,
  Users,
  ShieldAlert,
  Building2,
  TrendingUp,
  ChevronRight,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [offers, setOffers] = useState([]);
  const [recruiters, setRecruiters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      apiFetch("/admin/stats"),
      apiFetch("/admin/offers"),
      apiFetch("/admin/recruiters"),
    ])
      .then(([statsRes, offersRes, recruitersRes]) => {
        setStats(statsRes);
        setOffers(offersRes.slice(0, 5)); // Show only 5 recent
        setRecruiters(
          recruitersRes.filter(
            (r) => r.approved !== true && r.approved !== "denied",
          ),
        );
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
        Loading admin dashboard...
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
          <button
            className="btn-secondary"
            onClick={() => navigate("/admin/recruiters")}
          >
            Manage Recruiters
            {recruiters.length > 0 && (
              <span
                style={{
                  marginLeft: "8px",
                  background: "var(--danger)",
                  color: "white",
                  padding: "2px 6px",
                  borderRadius: "10px",
                  fontSize: "0.75rem",
                }}
              >
                {recruiters.length}
              </span>
            )}
          </button>
          <button
            className="btn-primary"
            onClick={() => navigate("/admin/create-offer")}
          >
            <Plus size={18} />
            Create Offer
          </button>
        </div>
      </div>

      {/* Stats Bento */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "20px",
        }}
      >
        <StatCard
          label="Total Applications"
          value={stats?.totalApplications || 0}
          icon={Users}
          color="var(--accent-primary)"
          bg="var(--accent-subtle)"
          onClick={() => navigate("/admin/stats")}
        />
        <StatCard
          label="Active Offers"
          value={stats?.openOffers || 0}
          icon={Building2}
          color="var(--warning)"
          bg="var(--warning-subtle)"
        />
        <StatCard
          label="Closed Drives"
          value={stats?.closedOffers || 0}
          icon={ShieldAlert}
          color="var(--text-secondary)"
          bg="var(--bg-tertiary)"
          onClick={() => navigate("/admin/past-placements")}
        />
        <StatCard
          label="Placed Students"
          value={stats?.placedStudents || 0}
          icon={TrendingUp}
          color="var(--success)"
          bg="var(--success-subtle)"
          onClick={() => navigate("/admin/stats")}
        />
      </div>

      {/* Main Grid Split */}
      <div
        style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "24px" }}
      >
        {/* Recent Offers List */}
        <div className="glass-panel" style={{ padding: "24px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "20px",
            }}
          >
            <h3 style={{ fontSize: "1.2rem" }}>Recent Offers</h3>
          </div>

          {offers.length === 0 ? (
            <div
              style={{
                padding: "40px",
                textAlign: "center",
                color: "var(--text-secondary)",
              }}
            >
              No offers created yet.
            </div>
          ) : (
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
                  <th style={{ paddingBottom: "12px" }}></th>
                </tr>
              </thead>
              <tbody>
                {offers.map((offer) => (
                  <tr
                    key={offer._id}
                    style={{
                      borderBottom: "1px solid var(--border-color)",
                      cursor: "pointer",
                    }}
                    onClick={() => navigate(`/admin/offer/${offer._id}`)}
                    className="row-hover"
                  >
                    <td style={{ padding: "16px 0", fontWeight: 500 }}>
                      {offer.companyId?.name}
                    </td>
                    <td
                      style={{
                        padding: "16px 0",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {offer.roleCount}
                    </td>
                    <td
                      style={{
                        padding: "16px 0",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {new Date(offer.deadline).toLocaleDateString()}
                    </td>
                    <td style={{ padding: "16px 0" }}>
                      <span
                        className={`badge ${offer.status === "open" ? "badge-success" : "badge-danger"}`}
                      >
                        {offer.status}
                      </span>
                    </td>
                    <td style={{ padding: "16px 0", textAlign: "right" }}>
                      <ChevronRight size={16} color="var(--text-secondary)" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Quick Review Sidebar */}
        <div className="glass-panel" style={{ padding: "24px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "20px",
            }}
          >
            <h3 style={{ fontSize: "1.2rem" }}>Pending Recruiters</h3>
            <button
              className="btn-secondary"
              style={{ padding: "4px 8px", fontSize: "0.75rem" }}
              onClick={() => navigate("/admin/recruiters")}
            >
              View All
            </button>
          </div>

          <div
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
          >
            {recruiters.length === 0 ? (
              <div
                style={{
                  fontSize: "0.9rem",
                  color: "var(--text-secondary)",
                  textAlign: "center",
                  padding: "20px 0",
                }}
              >
                No pending requests.
              </div>
            ) : (
              recruiters.slice(0, 3).map((r) => (
                <div
                  key={r._id}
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
                    {r.fullName}
                  </div>
                  <button
                    className="btn-primary"
                    style={{
                      width: "100%",
                      padding: "6px 12px",
                      fontSize: "0.8rem",
                      marginTop: "12px",
                    }}
                    onClick={() => navigate("/admin/recruiters")}
                  >
                    Review
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
      {/* Global styles since inline hover doesn't work well on tr */}
      <style>{`.row-hover:hover { background: var(--bg-tertiary); } .card-hover:hover { box-shadow: var(--shadow-glow); }`}</style>
    </div>
  );
};

const StatCard = ({ label, value, icon: Icon, color, bg, onClick }) => (
  <div
    onClick={onClick}
    className={onClick ? "card-hover" : ""}
    style={{
      padding: "24px",
      display: "flex",
      alignItems: "center",
      gap: "16px",
      background: "var(--bg-secondary)",
      borderRadius: "var(--radius-lg)",
      border: "1px solid var(--border-color)",
      cursor: onClick ? "pointer" : "default",
      transition: "all 0.2s",
    }}
  >
    <div
      style={{
        background: bg,
        width: "56px",
        height: "56px",
        borderRadius: "var(--radius-md)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Icon size={24} color={color} />
    </div>
    <div>
      <div style={{ fontSize: "1.8rem", fontWeight: 700, lineHeight: 1.1 }}>
        {value}
      </div>
      <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
        {label}
      </div>
    </div>
  </div>
);

export default AdminDashboard;
