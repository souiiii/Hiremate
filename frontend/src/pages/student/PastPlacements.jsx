import React, { useEffect, useState } from "react";
import { apiFetch } from "../../api";
import { Building2, CheckCircle2, ChevronRight, Award } from "lucide-react";
import { useNavigate } from "react-router-dom";

const PastPlacementsStudent = () => {
  const [placements, setPlacements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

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
          Past Placements
        </h1>
        <p>View historical placement records from completed drives</p>
      </div>

      {placements.length === 0 ? (
        <div
          className="glass-panel"
          style={{ padding: "60px 40px", textAlign: "center" }}
        >
          <Award size={48} style={{ opacity: 0.2, marginBottom: "16px" }} />
          <h3 style={{ marginBottom: "8px" }}>No Past Placements</h3>
          <p>No completed placement drives are available yet.</p>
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
                  <h3 style={{ fontSize: "1.05rem", paddingRight: "10px" }}>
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
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    color: "var(--text-secondary)",
                    fontSize: "0.85rem",
                  }}
                >
                  <Building2 size={14} />
                  <span>{drive.companyId?.name}</span>
                </div>
              </div>

              <div
                style={{
                  background: "var(--bg-tertiary)",
                  borderRadius: "var(--radius-md)",
                  padding: "16px",
                }}
              >
                <div
                  style={{
                    fontSize: "0.85rem",
                    color: "var(--text-secondary)",
                    marginBottom: "8px",
                  }}
                >
                  Selected Students
                </div>
                {drive.selectedStudents && drive.selectedStudents.length > 0 ? (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                    }}
                  >
                    {drive.selectedStudents.slice(0, 3).map((stu, i) => (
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
                            {stu.userId?.fullName}
                          </span>
                          <span
                            style={{
                              color: "var(--text-secondary)",
                              fontSize: "0.8rem",
                              marginLeft: "6px",
                            }}
                          >
                            ({stu.userId?.branch}) - {stu.roleId?.roleName}
                          </span>
                        </div>
                      </div>
                    ))}
                    {drive.selectedStudents.length > 3 && (
                      <div
                        style={{
                          fontSize: "0.8rem",
                          color: "var(--text-accent)",
                          marginTop: "4px",
                        }}
                      >
                        + {drive.selectedStudents.length - 3} more selected
                      </div>
                    )}
                  </div>
                ) : (
                  <div
                    style={{
                      fontSize: "0.9rem",
                      color: "var(--text-secondary)",
                    }}
                  >
                    No students selected.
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

export default PastPlacementsStudent;
