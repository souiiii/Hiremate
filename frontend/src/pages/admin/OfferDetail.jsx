import React, { useEffect, useState } from "react";
import { apiFetch } from "../../api";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  Building,
  Calendar,
  Edit2,
  ShieldAlert,
} from "lucide-react";
import RoundProgressTracker from "../../components/RoundProgressTracker";

const AdminOfferDetail = () => {
  const { offerId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // Admin needs full details + applicants per round
    Promise.all([
      apiFetch(`/admin/offers/${offerId}`),
      apiFetch(`/applications/offer/${offerId}`),
    ])
      .then(([offerRes, apps]) => {
        setData({
          offer: offerRes,
          roles: offerRes.roles,
          rounds: offerRes.rounds,
          applications: apps,
        });
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [offerId]);

  if (loading)
    return (
      <div
        style={{
          padding: "40px",
          textAlign: "center",
          color: "var(--text-secondary)",
        }}
      >
        Loading offer dashboard...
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
  if (!data) return null;

  const { offer, roles, rounds, applications } = data;

  // Build outcomes stats for the RoundProgressTracker
  const enrichedRounds = rounds.map((r) => {
    const passed = applications.filter((a) =>
      a.roundOutcomes?.some(
        (o) => o.roundId?._id === r._id && o.status === "passed",
      ),
    ).length;
    const failed = applications.filter((a) =>
      a.roundOutcomes?.some(
        (o) => o.roundId?._id === r._id && o.status === "failed",
      ),
    ).length;
    const pending = applications.filter((a) =>
      a.roundOutcomes?.some(
        (o) => o.roundId?._id === r._id && o.status === "pending",
      ),
    ).length;
    const totalSelectedForRound = passed + failed + pending;
    const isPublished = totalSelectedForRound > 0 && pending === 0;

    return { ...r, isPublished, outcomeStats: { passed, failed, pending } };
  });

  return (
    <div
      className="animate-fade-in"
      style={{
        display: "grid",
        gap: "24px",
        maxWidth: "900px",
        margin: "0 auto",
      }}
    >
      <button
        onClick={() => navigate("/admin")}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          background: "none",
          color: "var(--text-secondary)",
          fontSize: "0.9rem",
          alignSelf: "flex-start",
        }}
      >
        <ArrowLeft size={16} /> Back to Dashboard
      </button>

      {/* Header Panel */}
      <div
        className="glass-panel"
        style={{
          padding: "28px",
          display: "flex",
          flexDirection: "column",
          gap: "20px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: "16px",
          }}
        >
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "6px",
              }}
            >
              <h1 style={{ fontSize: "1.6rem", margin: 0 }}>
                {offer.DriveName}
              </h1>
              <span
                className={`badge ${offer.status === "open" ? "badge-success" : "badge-danger"}`}
              >
                {offer.status}
              </span>
            </div>
            <p
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                color: "var(--text-secondary)",
                fontSize: "0.95rem",
              }}
            >
              <Building size={16} /> {offer.companyId.name}
            </p>
          </div>

          <div style={{ display: "flex", gap: "12px" }}>
            {offer.status === "open" && (
              <button
                className="btn-secondary"
                onClick={() => navigate(`/admin/offer/${offer._id}/edit`)}
              >
                <Edit2 size={16} /> Edit Offer
              </button>
            )}
          </div>
        </div>

        {/* Info Grid */}
        <div
          style={{
            display: "flex",
            gap: "24px",
            padding: "16px",
            background: "var(--bg-tertiary)",
            borderRadius: "var(--radius-md)",
            border: "1px solid var(--border-color)",
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <Calendar size={20} color="var(--accent-primary)" />
            <div>
              <div
                style={{
                  fontSize: "0.75rem",
                  color: "var(--text-secondary)",
                  textTransform: "uppercase",
                }}
              >
                Deadline
              </div>
              <div style={{ fontWeight: 500 }}>
                {new Date(offer.deadline).toLocaleDateString()}
              </div>
            </div>
          </div>

          <div
            style={{ width: "1px", background: "var(--border-color)" }}
          ></div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <Users size={20} color="var(--warning)" />
            <div>
              <div
                style={{
                  fontSize: "0.75rem",
                  color: "var(--text-secondary)",
                  textTransform: "uppercase",
                }}
              >
                Applicants
              </div>
              <div style={{ fontWeight: 500 }}>{applications.length} Total</div>
            </div>
          </div>

          <div
            style={{ width: "1px", background: "var(--border-color)" }}
          ></div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <ShieldAlert size={20} color="var(--success)" />
            <div>
              <div
                style={{
                  fontSize: "0.75rem",
                  color: "var(--text-secondary)",
                  textTransform: "uppercase",
                }}
              >
                Eligibility
              </div>
              <div style={{ fontWeight: 500 }}>
                {offer.cgpaReq.map((r) => `${r.branch} (${r.cgpa})`).join(", ")}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Split */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 340px",
          gap: "24px",
        }}
      >
        {/* Rounds (Read Only for Admin) */}
        <div className="glass-panel" style={{ padding: "24px" }}>
          <h3
            style={{
              marginBottom: "20px",
              fontSize: "1.2rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            Placement Sequence
            <span
              style={{
                fontSize: "0.8rem",
                color: "var(--text-secondary)",
                fontWeight: "normal",
              }}
            >
              Admin View (Read-only)
            </span>
          </h3>
          {enrichedRounds.length === 0 ? (
            <div
              style={{
                padding: "20px",
                textAlign: "center",
                color: "var(--text-secondary)",
                background: "var(--bg-tertiary)",
                borderRadius: "var(--radius-md)",
              }}
            >
              No rounds defined.
            </div>
          ) : (
            <RoundProgressTracker rounds={enrichedRounds} />
          )}
        </div>

        {/* Roles Sidebar */}
        <div className="glass-panel" style={{ padding: "24px" }}>
          <h3 style={{ fontSize: "1.2rem", marginBottom: "20px" }}>
            Roles Offered
          </h3>
          <div style={{ display: "grid", gap: "12px" }}>
            {roles.length === 0 ? (
              <div
                style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}
              >
                No roles configured.
              </div>
            ) : (
              roles.map((r) => {
                // Count applications for this role
                const count = applications.filter(
                  (a) => a.roleId?._id === r._id,
                ).length;
                return (
                  <div
                    key={r._id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "12px",
                      background: "var(--bg-tertiary)",
                      borderRadius: "var(--radius-md)",
                      border: "1px solid var(--border-color)",
                    }}
                  >
                    <div style={{ fontWeight: 500 }}>{r.roleName}</div>
                    <div className="badge badge-primary">
                      {count} App{count !== 1 && "s"}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOfferDetail;
