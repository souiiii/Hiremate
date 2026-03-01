import React, { useEffect, useState } from "react";
import { apiFetch } from "../../api";
import { Award, CheckCircle2, ChevronRight, Download } from "lucide-react";
import { useNavigate } from "react-router-dom";

const PastPlacementsAdmin = () => {
  const [placements, setPlacements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    // GET /api/results/past-placements is scoped to all for Admin
    apiFetch("/results/past-placements")
      .then(setPlacements)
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
        Loading past placements archive...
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
      <div>
        <h1 style={{ fontSize: "1.8rem", marginBottom: "4px" }}>
          Placement Archive
        </h1>
        <p>
          Global view of all completed placement drives and hired candidates
        </p>
      </div>

      {placements.length === 0 ? (
        <div
          className="glass-panel"
          style={{ padding: "60px 40px", textAlign: "center" }}
        >
          <Award size={48} style={{ opacity: 0.2, marginBottom: "16px" }} />
          <h3 style={{ marginBottom: "8px" }}>No Completed Drives</h3>
          <p>The system does not have any finished placement drives yet.</p>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))",
            gap: "20px",
          }}
        >
          {placements.map((drive) => (
            <div
              key={drive._id}
              className="glass-panel card-hover"
              onClick={() => navigate(`/admin/offer/${drive._id}`)}
              style={{
                padding: "24px",
                display: "flex",
                flexDirection: "column",
                gap: "16px",
                cursor: "pointer",
                transition: "all 0.2s",
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    marginBottom: "4px",
                  }}
                >
                  <h3 style={{ fontSize: "1.1rem", paddingRight: "10px" }}>
                    {drive.DriveName}
                  </h3>
                  <ChevronRight
                    size={20}
                    color="var(--text-secondary)"
                    style={{ flexShrink: 0 }}
                  />
                </div>
                <div
                  style={{
                    color: "var(--text-secondary)",
                    fontSize: "0.85rem",
                    display: "flex",
                    gap: "10px",
                    alignItems: "center",
                  }}
                >
                  <span
                    style={{ fontWeight: 500, color: "var(--text-primary)" }}
                  >
                    {drive.companyId?.name}
                  </span>
                  • {drive.roles?.length || 0} Roles
                </div>
              </div>

              <div
                style={{
                  background: "var(--bg-tertiary)",
                  borderRadius: "var(--radius-md)",
                  padding: "16px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div
                    style={{
                      fontSize: "0.85rem",
                      color: "var(--text-secondary)",
                    }}
                  >
                    Hired Candidates
                  </div>
                  <div
                    className="badge badge-success"
                    style={{
                      background: "var(--success-subtle)",
                      color: "var(--success)",
                    }}
                  >
                    {drive.selectedCount || 0} Selected
                  </div>
                </div>

                {drive.placedStudents && drive.placedStudents.length > 0 ? (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      marginTop: "4px",
                    }}
                  >
                    {drive.placedStudents.slice(0, 3).map((stu, i) => (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          fontSize: "0.85rem",
                        }}
                      >
                        <div
                          style={{
                            width: "4px",
                            height: "4px",
                            background: "var(--success)",
                            borderRadius: "50%",
                          }}
                        ></div>
                        <span style={{ fontWeight: 500 }}>{stu.fullName}</span>
                        <span style={{ color: "var(--text-secondary)" }}>
                          ({stu.branch})
                        </span>
                      </div>
                    ))}
                    {drive.placedStudents.length > 3 && (
                      <div
                        style={{
                          fontSize: "0.8rem",
                          color: "var(--text-accent)",
                          marginTop: "4px",
                          fontWeight: 500,
                        }}
                      >
                        + {drive.placedStudents.length - 3} more
                      </div>
                    )}
                  </div>
                ) : (
                  <div
                    style={{
                      fontSize: "0.85rem",
                      color: "var(--text-secondary)",
                      fontStyle: "italic",
                      padding: "8px 0",
                    }}
                  >
                    No students successfully cleared all rounds.
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      <style>{`.card-hover:hover { border-color: var(--accent-primary); transform: translateY(-4px); box-shadow: var(--shadow-glow); }`}</style>
    </div>
  );
};

export default PastPlacementsAdmin;
