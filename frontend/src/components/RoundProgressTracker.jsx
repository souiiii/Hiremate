import React from "react";
import { CheckCircle2, Circle, XCircle, Clock } from "lucide-react";

/**
 * RoundProgressTracker
 * Props:
 *   rounds: [{ _id, roundName, roundNumber, isPublished, outcomeStats }]
 *   studentOutcome: optional — [{ roundId: {_id}, status }] — for student view
 *   onRoundClick: optional — callback(round) — for recruiter view
 */
const RoundProgressTracker = ({
  rounds = [],
  studentOutcome = null,
  onRoundClick,
}) => {
  const getStudentStatus = (roundId) => {
    if (!studentOutcome) return null;
    const o = studentOutcome.find(
      (x) => (x.roundId?._id || x.roundId) === roundId,
    );
    return o?.status || null;
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      {rounds.map((round, idx) => {
        const stuStatus = getStudentStatus(round._id);
        const isClickable = !!onRoundClick;

        let borderColor = "var(--border-color)";
        let icon = <Circle size={18} color="var(--text-secondary)" />;
        let statusLabel = round.isPublished ? "Results Published" : "Pending";

        if (stuStatus === "passed") {
          borderColor = "rgba(16,185,129,0.5)";
          icon = <CheckCircle2 size={18} color="var(--success)" />;
          statusLabel = "Passed";
        } else if (stuStatus === "failed") {
          borderColor = "rgba(239,68,68,0.5)";
          icon = <XCircle size={18} color="var(--danger)" />;
          statusLabel = "Not Selected";
        } else if (stuStatus === "pending") {
          borderColor = "rgba(245,158,11,0.5)";
          icon = <Clock size={18} color="var(--warning)" />;
          statusLabel = "Awaiting Results";
        } else if (round.isPublished) {
          borderColor = "rgba(16,185,129,0.3)";
          icon = <CheckCircle2 size={18} color="var(--success)" />;
        }

        return (
          <div
            key={round._id}
            onClick={() => isClickable && onRoundClick(round)}
            style={{
              background: "var(--bg-tertiary)",
              border: `1px solid ${borderColor}`,
              borderRadius: "var(--radius-md)",
              padding: "16px 20px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              cursor: isClickable ? "pointer" : "default",
              transition: "all 0.2s",
            }}
            className={isClickable ? "round-row-hover" : ""}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
              <div
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  background: "var(--bg-secondary)",
                  border: "1px solid var(--border-hover)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  color: "var(--text-secondary)",
                  flexShrink: 0,
                }}
              >
                {round.roundNumber}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: "0.95rem" }}>
                  {round.roundName}
                </div>
                <div
                  style={{
                    fontSize: "0.8rem",
                    color: "var(--text-secondary)",
                    marginTop: "2px",
                  }}
                >
                  Round {round.roundNumber}
                  {round.outcomeStats && !stuStatus && (
                    <span style={{ marginLeft: "8px" }}>
                      · {round.outcomeStats.passed} passed ·{" "}
                      {round.outcomeStats.failed} failed
                      {round.outcomeStats.pending > 0 &&
                        ` · ${round.outcomeStats.pending} pending`}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              {icon}
              <span
                style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}
              >
                {statusLabel}
              </span>
            </div>
          </div>
        );
      })}

      <style>{`
        .round-row-hover:hover {
          background: var(--bg-secondary) !important;
          border-color: var(--accent-primary) !important;
        }
      `}</style>
    </div>
  );
};

export default RoundProgressTracker;
