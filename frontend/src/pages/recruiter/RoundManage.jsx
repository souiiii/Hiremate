import React, { useEffect, useState } from "react";
import { apiFetch } from "../../api";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, CheckCircle2, User, XCircle } from "lucide-react";

const RoundManage = () => {
  const { offerId, roundId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState({}); // { applicationId: "passed" | "failed" }

  const load = () => {
    setLoading(true);
    // GET /api/rounds/:roundId/eligible-applicants
    apiFetch(`/rounds/${roundId}/eligible-applicants`)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [roundId]);

  const handleStatusChange = (appId, status) => {
    setResults((prev) => ({ ...prev, [appId]: status }));
  };

  const handlePublish = async () => {
    // Check if every applicant has a result
    const missing = data.applicants.some((a) => !results[a._id]);
    if (missing) {
      if (
        !window.confirm(
          "Some applicants don't have a result selected. They will be marked as 'failed' implicitly. Continue?",
        )
      ) {
        return;
      }
    }

    // Format for backend: { outcomes: [{ applicationId: "...", status: "passed" }] }
    // Backend allows "passed" or "failed". If omitted, we should probably mark "failed".
    const outcomes = data.applicants.map((a) => ({
      applicationId: a._id,
      status: results[a._id] || "failed",
    }));

    setSaving(true);
    setError("");
    try {
      await apiFetch(`/rounds/${roundId}/outcomes/publish`, {
        method: "POST",
        body: JSON.stringify({ outcomes }),
      });
      navigate(`/recruiter/offer/${offerId}`);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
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
        Loading eligible applicants...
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

  const { round, applicants, isPublished } = data;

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
      <button
        onClick={() => navigate(`/recruiter/offer/${offerId}`)}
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
        <ArrowLeft size={16} /> Back to Offer
      </button>

      <div className="glass-panel" style={{ padding: "28px" }}>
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
                fontSize: "0.85rem",
                color: "var(--text-secondary)",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
                marginBottom: "4px",
              }}
            >
              Round {round.roundNumber} Evaluation
            </div>
            <h1 style={{ fontSize: "1.6rem", marginBottom: "6px" }}>
              {round.roundName}
            </h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
              {isPublished
                ? "Results have been published and locked."
                : "Select students who passed this round. Unselected students will fail."}
            </p>
          </div>
          {!isPublished && (
            <button
              className="btn-primary"
              onClick={handlePublish}
              disabled={saving || applicants.length === 0}
            >
              {saving ? "Publishing..." : "Publish Results"}
            </button>
          )}
          {isPublished && (
            <span
              className="badge badge-success"
              style={{ padding: "8px 12px" }}
            >
              <CheckCircle2 size={14} style={{ marginRight: "6px" }} /> Results
              Published
            </span>
          )}
        </div>
      </div>

      <div className="glass-panel" style={{ padding: "24px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
          }}
        >
          <h3 style={{ fontSize: "1.1rem" }}>
            Eligible Candidates ({applicants.length})
          </h3>
        </div>

        {applicants.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "40px",
              color: "var(--text-secondary)",
              background: "var(--bg-tertiary)",
              borderRadius: "var(--radius-md)",
            }}
          >
            <User
              size={32}
              style={{
                opacity: 0.3,
                marginBottom: "12px",
                margin: "0 auto",
                display: "block",
              }}
            />
            No active candidates available for this round.
          </div>
        ) : (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "12px" }}
          >
            {applicants.map((app) => {
              // If published, we show their actual DB outcome.
              // We didn't fetch their DB outcome here, but `eligible-applicants` returns applicants that made it to this round.
              // Wait, if it's published, `eligible-applicants` won't tell us their outcome for THIS round.
              // Actually, the API says "eligible-applicants" filters by "status: applied" and previous round passes.
              // If it's published, we might just want to show they are locked.
              // For simplicity, we just use the UI state, but really published means we can't edit.
              const isPassed = results[app._id] === "passed";
              const isFailed = results[app._id] === "failed";

              return (
                <div
                  key={app._id}
                  style={{
                    background: "var(--bg-tertiary)",
                    border: `1px solid ${isPassed ? "var(--success)" : isFailed ? "var(--danger)" : "var(--border-color)"}`,
                    borderRadius: "var(--radius-md)",
                    padding: "16px 20px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    transition: "all 0.2s",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "16px",
                    }}
                  >
                    <div
                      style={{
                        width: "40px",
                        height: "40px",
                        borderRadius: "50%",
                        background: "var(--bg-secondary)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "var(--text-secondary)",
                      }}
                    >
                      <User size={20} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>
                        {app.userId.fullName}
                      </div>
                      <div
                        style={{
                          fontSize: "0.8rem",
                          color: "var(--text-secondary)",
                          marginTop: "2px",
                        }}
                      >
                        {app.userId.branch} · CGPA: {app.userId.cgpa} · Role:{" "}
                        {app.roleId.roleName}
                      </div>
                    </div>
                  </div>

                  {!isPublished && (
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        onClick={() => handleStatusChange(app._id, "passed")}
                        style={{
                          background: isPassed
                            ? "var(--success-subtle)"
                            : "transparent",
                          color: isPassed
                            ? "var(--success)"
                            : "var(--text-secondary)",
                          border: `1px solid ${isPassed ? "var(--success)" : "var(--border-color)"}`,
                          padding: "8px 16px",
                          borderRadius: "var(--radius-md)",
                          fontSize: "0.85rem",
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          cursor: "pointer",
                          transition: "all 0.2s",
                        }}
                      >
                        <CheckCircle2 size={16} /> Pass
                      </button>
                      <button
                        onClick={() => handleStatusChange(app._id, "failed")}
                        style={{
                          background: isFailed
                            ? "var(--danger-subtle)"
                            : "transparent",
                          color: isFailed
                            ? "var(--danger)"
                            : "var(--text-secondary)",
                          border: `1px solid ${isFailed ? "var(--danger)" : "var(--border-color)"}`,
                          padding: "8px 16px",
                          borderRadius: "var(--radius-md)",
                          fontSize: "0.85rem",
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          cursor: "pointer",
                          transition: "all 0.2s",
                        }}
                      >
                        <XCircle size={16} /> Fail
                      </button>
                    </div>
                  )}
                  {isPublished && (
                    <div
                      style={{
                        fontSize: "0.85rem",
                        color: "var(--text-secondary)",
                      }}
                    >
                      Results Locked
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default RoundManage;
