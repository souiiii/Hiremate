import React, { useEffect, useState } from "react";
import { apiFetch } from "../../api";
import { CheckCircle2, ChevronRight, Award } from "lucide-react";

// Recruiter Past Placements (scoped to their company by backend)
const PastPlacementsRecruiter = () => {
  const [placements, setPlacements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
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
        Loading past placements...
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
          Completed Drives
        </h1>
        <p>
          View placement records for all completed recruitment drives at your
          company
        </p>
      </div>

      {placements.length === 0 ? (
        <div
          className="glass-panel"
          style={{ padding: "60px 40px", textAlign: "center" }}
        >
          <Award size={48} style={{ opacity: 0.2, marginBottom: "16px" }} />
          <h3 style={{ marginBottom: "8px" }}>No Completed Drives</h3>
          <p>Your company has not finished any placement drives yet.</p>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
            gap: "20px",
          }}
        >
          {placements.map((drive) => (
            <div
              key={drive._id}
              className="glass-panel"
              style={{
                padding: "24px",
                display: "flex",
                flexDirection: "column",
                gap: "16px",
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
                  <span
                    className="badge badge-success"
                    style={{ flexShrink: 0 }}
                  >
                    Completed
                  </span>
                </div>
                <div
                  style={{
                    color: "var(--text-secondary)",
                    fontSize: "0.85rem",
                  }}
                >
                  Ran {drive.rounds?.length || 0} Rounds ·{" "}
                  {drive.roles?.length || 0} Roles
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
                    Selected Students
                  </div>
                  <div className="badge badge-primary">
                    {drive.selectedCount || 0} Hired
                  </div>
                </div>

                {drive.placedStudents && drive.placedStudents.length > 0 ? (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                      marginTop: "4px",
                    }}
                  >
                    {drive.placedStudents.slice(0, 4).map((stu, i) => (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                        }}
                      >
                        <CheckCircle2 size={16} color="var(--success)" />
                        <div style={{ fontSize: "0.9rem" }}>
                          <span style={{ fontWeight: 500 }}>
                            {stu.fullName}
                          </span>
                          <span
                            style={{
                              color: "var(--text-secondary)",
                              fontSize: "0.8rem",
                              marginLeft: "6px",
                            }}
                          >
                            ({stu.branch})
                          </span>
                        </div>
                      </div>
                    ))}
                    {drive.placedStudents.length > 4 && (
                      <div
                        style={{
                          fontSize: "0.8rem",
                          color: "var(--text-accent)",
                          marginTop: "4px",
                          textAlign: "center",
                          background: "var(--bg-secondary)",
                          padding: "6px",
                          borderRadius: "var(--radius-sm)",
                        }}
                      >
                        + {drive.placedStudents.length - 4} more hired
                      </div>
                    )}
                  </div>
                ) : (
                  <div
                    style={{
                      fontSize: "0.9rem",
                      color: "var(--text-secondary)",
                      fontStyle: "italic",
                    }}
                  >
                    No students were hired during this drive.
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PastPlacementsRecruiter;
