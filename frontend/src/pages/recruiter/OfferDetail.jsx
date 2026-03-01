import React, { useEffect, useState } from "react";
import { apiFetch } from "../../api";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Users, ExternalLink, ShieldCheck } from "lucide-react";
import RoundProgressTracker from "../../components/RoundProgressTracker";

const RecruiterOfferDetail = () => {
  const { offerId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [finishing, setFinishing] = useState(false);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    apiFetch(`/applications/offer/${offerId}`)
      .then((apps) => {
        // Find offer info from the first app (if exists) or fallback
        // The backend GET /api/admin/offers/:id works for admin, but we are recruiter.
        // Actually, applications/offer/:id gives us applicants and rounds.
        // Let's use the rounds array to reconstruct round progress
        // Wait, we need Offer details too. We can fetch public offer details.
        return apiFetch(`/offers/${offerId}`).then((offer) => ({
          offer,
          applications: apps,
          // we only need rounds to show progress
          rounds: apps[0]?.rounds || offer.rounds || [],
        }));
      })
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [offerId]);

  const handleFinishDrive = async () => {
    if (
      !window.confirm(
        "Are you sure you want to finish this placement drive? This will lock all outcomes, mark students as placed, and close the offer forever.",
      )
    )
      return;
    setFinishing(true);
    setError("");
    try {
      await apiFetch(`/results/finish-drive/${offerId}`, { method: "POST" });
      navigate("/recruiter/past-placements");
    } catch (e) {
      setError(e.message);
    } finally {
      setFinishing(false);
    }
  };

  // Click on a round -> navigate to RoundManage
  const handleRoundClick = (round) => {
    navigate(`/recruiter/offer/${offerId}/round/${round._id}`);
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
        Loading offer details...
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

  const { offer, applications, rounds } = data;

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
    // Check if the round is mathematically published via outcomes
    // Actually we don't have isPublished flag in the model, we infer from total outcomes vs pending
    const totalSelectedForRound = passed + failed + pending;
    const isPublished = totalSelectedForRound > 0 && pending === 0;

    return {
      ...r,
      isPublished,
      outcomeStats: { passed, failed, pending },
    };
  });

  const allRoundsPublished =
    enrichedRounds.length > 0 && enrichedRounds.every((r) => r.isPublished);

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
      {/* Back */}
      <button
        onClick={() => navigate("/recruiter")}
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
            <h1 style={{ fontSize: "1.6rem", marginBottom: "6px" }}>
              {offer.DriveName}
            </h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
              Manage rounds and publish results
            </p>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                fontSize: "0.85rem",
                color: "var(--text-secondary)",
              }}
            >
              <Users size={16} /> Total Applicants: {applications.length}
            </div>

            <button
              className="btn-primary"
              style={{
                background: allRoundsPublished
                  ? "var(--success)"
                  : "var(--bg-tertiary)",
                borderColor: allRoundsPublished
                  ? "var(--success)"
                  : "var(--border-color)",
                opacity: allRoundsPublished ? 1 : 0.5,
                cursor: allRoundsPublished ? "pointer" : "not-allowed",
              }}
              disabled={!allRoundsPublished || finishing}
              onClick={handleFinishDrive}
            >
              <ShieldCheck size={16} />
              {finishing ? "Finishing..." : "Finish Drive & Place Students"}
            </button>
          </div>
        </div>
        {!allRoundsPublished && (
          <div
            style={{
              fontSize: "0.75rem",
              color: "var(--text-secondary)",
              textAlign: "right",
              marginTop: "4px",
            }}
          >
            All rounds must be published before finishing
          </div>
        )}
      </div>

      <div className="glass-panel" style={{ padding: "24px" }}>
        <h3
          style={{
            marginBottom: "20px",
            fontSize: "1.2rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          Rounds
          <span
            style={{
              fontSize: "0.8rem",
              color: "var(--text-secondary)",
              fontWeight: "normal",
            }}
          >
            Click a round to publish results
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
            No rounds defined. Administrator must configure this offer.
          </div>
        ) : (
          <RoundProgressTracker
            rounds={enrichedRounds}
            onRoundClick={handleRoundClick}
          />
        )}
      </div>
    </div>
  );
};

export default RecruiterOfferDetail;
