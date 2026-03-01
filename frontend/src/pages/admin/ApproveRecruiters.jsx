import React, { useEffect, useState } from "react";
import { apiFetch } from "../../api";
import { ShieldAlert, CheckCircle2, User, Building } from "lucide-react";

const ApproveRecruiters = () => {
  const [recruiters, setRecruiters] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState("");

  const loadData = () => {
    setLoading(true);
    Promise.all([apiFetch("/admin/recruiters"), apiFetch("/companies")])
      .then(([recs, comps]) => {
        setRecruiters(recs);
        setCompanies(comps);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAction = async (id, action, companyId = null) => {
    if (action === true && !companyId) {
      alert("Please select a company to assign this recruiter to.");
      return;
    }

    setProcessingId(id);
    setError("");

    try {
      await apiFetch(`/admin/recruiters/${id}/approve`, {
        method: "PATCH",
        body: JSON.stringify({ approved: action, companyId }),
      });
      loadData();
    } catch (e) {
      setError(e.message);
    } finally {
      setProcessingId(null);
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
        Loading recruiters...
      </div>
    );

  const pending = recruiters.filter(
    (r) => r.approved !== true && r.approved !== "denied",
  );
  const approved = recruiters.filter((r) => r.approved === true);
  const denied = recruiters.filter((r) => r.approved === "denied");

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
          Manage Recruiters
        </h1>
        <p>Review recruiter signups and assign them to companies.</p>
      </div>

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

      <div className="glass-panel" style={{ padding: "24px" }}>
        <h3
          style={{
            fontSize: "1.2rem",
            marginBottom: "20px",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <ShieldAlert size={20} color="var(--warning)" />
          Pending Review ({pending.length})
        </h3>

        {pending.length === 0 ? (
          <div style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
            No pending recruiter requests.
          </div>
        ) : (
          <div style={{ display: "grid", gap: "16px" }}>
            {pending.map((r) => (
              <RecruiterCard
                key={r._id}
                recruiter={r}
                companies={companies}
                onAction={handleAction}
                isProcessing={processingId === r._id}
              />
            ))}
          </div>
        )}
      </div>

      <div className="glass-panel" style={{ padding: "24px" }}>
        <h3
          style={{
            fontSize: "1.2rem",
            marginBottom: "20px",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <CheckCircle2 size={20} color="var(--success)" />
          Approved Recruiters ({approved.length})
        </h3>

        {approved.length === 0 ? (
          <div style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
            No approved recruiters.
          </div>
        ) : (
          <div style={{ display: "grid", gap: "12px" }}>
            {approved.map((r) => (
              <div
                key={r._id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "16px",
                  background: "var(--bg-tertiary)",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--border-color)",
                }}
              >
                <div>
                  <div style={{ fontWeight: 600 }}>{r.fullName}</div>
                  <div
                    style={{
                      fontSize: "0.85rem",
                      color: "var(--text-secondary)",
                    }}
                  >
                    {r.email}
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontSize: "0.85rem",
                    color: "var(--text-secondary)",
                  }}
                >
                  <Building size={16} />
                  {r.companyId?.name || "No Company Assigned"}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {denied.length > 0 && (
        <div className="glass-panel" style={{ padding: "24px", opacity: 0.7 }}>
          <h3 style={{ fontSize: "1.2rem", marginBottom: "20px" }}>
            Denied Requests ({denied.length})
          </h3>
          <div style={{ display: "grid", gap: "12px" }}>
            {denied.map((r) => (
              <div
                key={r._id}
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
                  <div style={{ fontWeight: 600 }}>{r.fullName}</div>
                  <div
                    style={{
                      fontSize: "0.85rem",
                      color: "var(--text-secondary)",
                    }}
                  >
                    {r.email}
                  </div>
                </div>
                <span className="badge badge-danger">Denied</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const RecruiterCard = ({ recruiter, companies, onAction, isProcessing }) => {
  const [selectedCompany, setSelectedCompany] = useState("");

  const handleApprove = () => {
    onAction(recruiter._id, true, selectedCompany);
  };

  const handleDeny = () => {
    if (
      window.confirm(`Are you sure you want to deny ${recruiter.fullName}?`)
    ) {
      onAction(recruiter._id, "denied");
    }
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        padding: "20px",
        background: "var(--bg-tertiary)",
        borderRadius: "var(--radius-md)",
        border: "1px solid var(--warning-subtle)",
        gap: "20px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
        <div
          style={{
            width: "48px",
            height: "48px",
            borderRadius: "50%",
            background: "var(--bg-secondary)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <User size={24} color="var(--text-secondary)" />
        </div>
        <div>
          <div style={{ fontWeight: 600, fontSize: "1.1rem" }}>
            {recruiter.fullName}
          </div>
          <div
            style={{
              fontSize: "0.85rem",
              color: "var(--text-secondary)",
              marginTop: "2px",
            }}
          >
            {recruiter.email}
          </div>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          flexWrap: "wrap",
        }}
      >
        <select
          className="input-field"
          style={{
            width: "200px",
            padding: "8px 12px",
            background: "var(--bg-primary)",
          }}
          value={selectedCompany}
          onChange={(e) => setSelectedCompany(e.target.value)}
        >
          <option value="">-- Assign Company --</option>
          {companies.map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>

        <button
          className="btn-primary"
          disabled={!selectedCompany || isProcessing}
          onClick={handleApprove}
          style={{ padding: "8px 16px" }}
        >
          {isProcessing ? "Processing..." : "Approve"}
        </button>
        <button
          className="btn-secondary"
          disabled={isProcessing}
          onClick={handleDeny}
          style={{
            padding: "8px 16px",
            borderColor: "var(--danger-subtle)",
            color: "var(--danger)",
          }}
        >
          Deny
        </button>
      </div>
    </div>
  );
};

export default ApproveRecruiters;
