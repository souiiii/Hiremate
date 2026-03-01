import React, { useEffect, useState } from "react";
import { apiFetch } from "../../api";
import { ArrowLeft, Save, Trash2, Plus } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";

const EditOffer = () => {
  const { offerId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [companies, setCompanies] = useState([]);

  const [form, setForm] = useState({
    DriveName: "",
    offerDesc: "",
    deadline: "",
    cgpaReq: [],
  });

  const branchOptions = ["CSE", "IT", "ECE", "EEE", "MECH", "CIVIL", "OTHER"];

  useEffect(() => {
    Promise.all([apiFetch(`/admin/offers/${offerId}`), apiFetch("/companies")])
      .then(([offerData, comps]) => {
        setCompanies(comps);
        setForm({
          DriveName: offerData.DriveName,
          offerDesc: offerData.offerDesc,
          companyId: offerData.companyId._id,
          deadline: new Date(offerData.deadline).toISOString().split("T")[0],
          cgpaReq: offerData.cgpaReq || [],
        });
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [offerId]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      await apiFetch(`/admin/offers/${offerId}`, {
        method: "PATCH",
        body: JSON.stringify(form),
      });
      navigate(`/admin/offer/${offerId}`);
    } catch (err) {
      setError(err.message);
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
        Loading offer details...
      </div>
    );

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
        onClick={() => navigate(`/admin/offer/${offerId}`)}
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

      <div>
        <h1 style={{ fontSize: "1.8rem", marginBottom: "4px" }}>
          Edit Placement Offer
        </h1>
        <p>
          Modify open offer configuration. Roles and rounds cannot be modified
          here once applications start.
        </p>
      </div>

      {error && (
        <div
          style={{
            padding: "14px",
            background: "var(--danger-subtle)",
            color: "var(--danger)",
            borderRadius: "var(--radius-md)",
            border: "1px solid rgba(239,68,68,0.3)",
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleUpdate} style={{ display: "grid", gap: "24px" }}>
        {/* Basic Details */}
        <div className="glass-panel" style={{ padding: "24px" }}>
          <h3 style={{ fontSize: "1.1rem", marginBottom: "16px" }}>
            Basic Details
          </h3>

          <div className="form-group">
            <label className="form-label">Drive Name</label>
            <input
              required
              type="text"
              className="input-field"
              value={form.DriveName}
              onChange={(e) => setForm({ ...form, DriveName: e.target.value })}
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "16px",
            }}
          >
            <div className="form-group">
              <label className="form-label">Company</label>
              <select
                disabled
                className="input-field"
                value={form.companyId}
                style={{ opacity: 0.7 }}
              >
                {companies.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <span
                style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}
              >
                Company cannot be changed after creation
              </span>
            </div>
            <div className="form-group">
              <label className="form-label">Application Deadline</label>
              <input
                required
                type="date"
                className="input-field"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Description</label>
            <textarea
              required
              className="input-field"
              rows={4}
              value={form.offerDesc}
              onChange={(e) => setForm({ ...form, offerDesc: e.target.value })}
            />
          </div>
        </div>

        {/* Eligibility Criteria */}
        <div className="glass-panel" style={{ padding: "24px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "16px",
            }}
          >
            <h3 style={{ fontSize: "1.1rem" }}>
              Branch Eligibility & CGPA Cutoff
            </h3>
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: "6px 12px", fontSize: "0.8rem" }}
              onClick={() =>
                setForm({
                  ...form,
                  cgpaReq: [...form.cgpaReq, { branch: "IT", cgpa: 7.0 }],
                })
              }
            >
              <Plus size={14} /> Add Branch
            </button>
          </div>

          <div style={{ display: "grid", gap: "12px" }}>
            {form.cgpaReq.map((req, i) => (
              <div
                key={i}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr auto",
                  gap: "12px",
                  alignItems: "center",
                }}
              >
                <select
                  className="input-field"
                  value={req.branch}
                  onChange={(e) => {
                    const newReqs = [...form.cgpaReq];
                    newReqs[i].branch = e.target.value;
                    setForm({ ...form, cgpaReq: newReqs });
                  }}
                >
                  {branchOptions.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
                <input
                  required
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  className="input-field"
                  value={req.cgpa}
                  onChange={(e) => {
                    const newReqs = [...form.cgpaReq];
                    newReqs[i].cgpa = parseFloat(e.target.value) || 0;
                    setForm({ ...form, cgpaReq: newReqs });
                  }}
                />
                {form.cgpaReq.length > 1 && (
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{
                      padding: "12px",
                      borderColor: "var(--danger-subtle)",
                      color: "var(--danger)",
                    }}
                    onClick={() =>
                      setForm({
                        ...form,
                        cgpaReq: form.cgpaReq.filter((_, idx) => idx !== i),
                      })
                    }
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="btn-primary"
          disabled={saving}
          style={{
            padding: "16px",
            fontSize: "1.1rem",
            display: "flex",
            justifyContent: "center",
            gap: "8px",
          }}
        >
          <Save size={20} />
          {saving ? "Saving Changes..." : "Save Configuration"}
        </button>
      </form>
    </div>
  );
};

export default EditOffer;
