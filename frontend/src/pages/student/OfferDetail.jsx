import React, { useEffect, useState } from "react";
import { apiFetch } from "../../api";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Building2, Clock, XCircle } from "lucide-react";
import RoundProgressTracker from "../../components/RoundProgressTracker";

const OfferDetailStudent = () => {
  const { offerId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [withdrawing, setWithdrawing] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    apiFetch(`/offers/${offerId}`)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [offerId]);

  const handleWithdraw = async () => {
    if (
      !window.confirm(
        "Withdraw your application? This will remove this offer from your dashboard.",
      )
    )
      return;
    setWithdrawing(true);
    try {
      await apiFetch(`/offers/${offerId}/withdraw`, { method: "PATCH" });
      navigate("/student");
    } catch (e) {
      setError(e.message);
    } finally {
      setWithdrawing(false);
    }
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
        Loading...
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

  const app = data.studentApplication;
  const offer = data;
  const isClosed = offer.status === "closed";
  const canWithdraw = app && app.status === "applied" && !isClosed;

  return (
    <div
      className="animate-fade-in"
      style={{
        display: "grid",
        gap: "24px",
        maxWidth: "800px",
        margin: "0 auto",
      }}
    >
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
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
        <ArrowLeft size={16} /> Back
      </button>

      {/* Offer Header */}
      <div className="glass-panel" style={{ padding: "28px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            flexWrap: "wrap",
            gap: "12px",
            marginBottom: "16px",
          }}
        >
          <div>
            <h1 style={{ fontSize: "1.6rem", marginBottom: "6px" }}>
              {offer.DriveName}
            </h1>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                color: "var(--text-secondary)",
                fontSize: "0.9rem",
              }}
            >
              <Building2 size={15} />
              <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>
                {offer.companyId?.name}
              </span>
              <span>·</span>
              <span>{offer.companyId?.companyType}</span>
            </div>
          </div>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <span
              className={`badge ${isClosed ? "badge-danger" : "badge-success"}`}
            >
              {isClosed ? "Drive Closed" : "Open"}
            </span>
            {canWithdraw && (
              <button
                className="btn-secondary"
                style={{
                  padding: "8px 16px",
                  fontSize: "0.85rem",
                  borderColor: "var(--danger-subtle)",
                  color: "var(--danger)",
                }}
                onClick={handleWithdraw}
                disabled={withdrawing}
              >
                <XCircle size={14} />
                {withdrawing ? "Withdrawing..." : "Withdraw"}
              </button>
            )}
          </div>
        </div>

        <p style={{ lineHeight: 1.7, marginBottom: "16px" }}>
          {offer.offerDesc}
        </p>

        <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
          <div
            style={{
              fontSize: "0.85rem",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              color: "var(--text-secondary)",
            }}
          >
            <Clock size={13} />
            Deadline: {new Date(offer.deadline).toLocaleDateString()}
          </div>
          {app && (
            <div
              style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}
            >
              Applied Role:{" "}
              <strong style={{ color: "var(--text-primary)" }}>
                {app.roleId?.roleName}
              </strong>
            </div>
          )}
        </div>
      </div>

      {/* No application */}
      {!app && (
        <div
          style={{
            padding: "20px",
            background: "var(--warning-subtle)",
            borderRadius: "var(--radius-md)",
            border: "1px solid rgba(245,158,11,0.3)",
            color: "var(--warning)",
            fontSize: "0.9rem",
          }}
        >
          You haven't applied to this offer yet.
        </div>
      )}

      {/* Round Progress */}
      {offer.rounds && offer.rounds.length > 0 && (
        <div className="glass-panel" style={{ padding: "24px" }}>
          <h3 style={{ marginBottom: "20px", fontSize: "1.1rem" }}>
            Round Progress
          </h3>
          <RoundProgressTracker
            rounds={offer.rounds}
            studentOutcome={app?.roundOutcomes || []}
          />
        </div>
      )}

      {/* Final Result */}
      {isClosed && app && (
        <div>
          {(() => {
            const lastRound = offer.rounds?.[offer.rounds.length - 1];
            const lastOutcome = app.roundOutcomes?.find(
              (o) => (o.roundId?._id || o.roundId) === lastRound?._id,
            );
            const isSelected = lastOutcome?.status === "passed";
            return (
              <div
                style={{
                  padding: "20px 24px",
                  background: isSelected
                    ? "var(--success-subtle)"
                    : "var(--danger-subtle)",
                  border: `1px solid ${isSelected ? "rgba(16,185,129,0.3)" : "rgba(239,68,68,0.3)"}`,
                  borderRadius: "var(--radius-md)",
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontSize: "1.2rem",
                    fontWeight: 700,
                    color: isSelected ? "var(--success)" : "var(--danger)",
                    marginBottom: "4px",
                  }}
                >
                  {isSelected
                    ? "🎉 Congratulations — You're Selected!"
                    : "Drive Closed"}
                </div>
                <p
                  style={{
                    fontSize: "0.875rem",
                    color: isSelected
                      ? "var(--success)"
                      : "var(--text-secondary)",
                  }}
                >
                  {isSelected
                    ? `You have been selected at ${offer.companyId?.name}.`
                    : "The placement drive has concluded. Thank you for participating."}
                </p>
              </div>
            );
          })()}
        </div>
      )}

      {error && (
        <div
          style={{
            padding: "14px",
            background: "var(--danger-subtle)",
            color: "var(--danger)",
            borderRadius: "var(--radius-md)",
          }}
        >
          {error}
        </div>
      )}
    </div>
  );
};

export default OfferDetailStudent;
