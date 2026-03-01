import React, { useEffect, useState } from "react";
import { apiFetch } from "../../api";
import { Plus, Trash2, ArrowLeft, Save } from "lucide-react";
import { useNavigate } from "react-router-dom";

const CreateOffer = () => {
  const navigate = useNavigate();
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    DriveName: "",
    offerDesc: "",
    companyId: "",
    deadline: "",
    cgpaReq: [{ branch: "CSE", cgpa: 7.0 }],
    roles: [{ roleName: "" }],
    rounds: [{ roundName: "Online Assessment", roundNumber: 1 }],
  });

  useEffect(() => {
    apiFetch("/companies")
      .then(setCompanies)
      .catch((e) => setError("Failed to load companies"))
      .finally(() => setLoading(false));
  }, []);

  const branchOptions = ["CSE", "IT", "ECE", "EEE", "MECH", "CIVIL", "OTHER"];

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      // Basic validation
      if (!form.companyId) throw new Error("Please select a company");
      if (form.roles.some((r) => !r.roleName))
        throw new Error("All roles must have a name");
      if (form.rounds.some((r) => !r.roundName))
        throw new Error("All rounds must have a name");

      const res = await apiFetch("/admin/offers", {
        method: "POST",
        body: JSON.stringify(form),
      });
      navigate(`/admin/offer/${res.offer._id}`);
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
        Loading...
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
        <ArrowLeft size={16} /> Back
      </button>

      <div>
        <h1 style={{ fontSize: "1.8rem", marginBottom: "4px" }}>
          Create Placement Offer
        </h1>
        <p>
          Configure a new placement drive including roles, rounds, and
          eligibility.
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

      <form onSubmit={handleCreate} style={{ display: "grid", gap: "24px" }}>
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
              placeholder="e.g. Google Software Engineering 2026"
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
                required
                className="input-field"
                value={form.companyId}
                onChange={(e) =>
                  setForm({ ...form, companyId: e.target.value })
                }
                style={{ appearance: "none", background: "var(--bg-tertiary)" }}
              >
                <option value="">Select Company</option>
                {companies.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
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
            <label className="form-label">Description / Important Notes</label>
            <textarea
              required
              className="input-field"
              rows={3}
              placeholder="Provide details about the roles, package, location, etc."
              value={form.offerDesc}
              onChange={(e) => setForm({ ...form, offerDesc: e.target.value })}
            />
          </div>
        </div>

        {/* Roles */}
        <div className="glass-panel" style={{ padding: "24px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "16px",
            }}
          >
            <h3 style={{ fontSize: "1.1rem" }}>Roles Offered</h3>
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: "6px 12px", fontSize: "0.8rem" }}
              onClick={() =>
                setForm({ ...form, roles: [...form.roles, { roleName: "" }] })
              }
            >
              <Plus size={14} /> Add Role
            </button>
          </div>

          <div style={{ display: "grid", gap: "12px" }}>
            {form.roles.map((role, i) => (
              <div key={i} style={{ display: "flex", gap: "12px" }}>
                <input
                  required
                  type="text"
                  className="input-field"
                  placeholder="e.g. SDE 1, Frontend Developer"
                  value={role.roleName}
                  onChange={(e) => {
                    const newRoles = [...form.roles];
                    newRoles[i].roleName = e.target.value;
                    setForm({ ...form, roles: newRoles });
                  }}
                />
                {form.roles.length > 1 && (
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
                        roles: form.roles.filter((_, idx) => idx !== i),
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
                  placeholder="Min CGPA"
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

        {/* Rounds */}
        <div className="glass-panel" style={{ padding: "24px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "16px",
            }}
          >
            <h3 style={{ fontSize: "1.1rem" }}>Interview Rounds</h3>
            <button
              type="button"
              className="btn-secondary"
              style={{ padding: "6px 12px", fontSize: "0.8rem" }}
              onClick={() =>
                setForm({
                  ...form,
                  rounds: [
                    ...form.rounds,
                    { roundName: "", roundNumber: form.rounds.length + 1 },
                  ],
                })
              }
            >
              <Plus size={14} /> Add Round
            </button>
          </div>

          <div style={{ display: "grid", gap: "12px" }}>
            {form.rounds.map((round, i) => (
              <div
                key={i}
                style={{ display: "flex", gap: "12px", alignItems: "center" }}
              >
                <div
                  style={{
                    background: "var(--bg-tertiary)",
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "1px solid var(--border-color)",
                    flexShrink: 0,
                  }}
                >
                  {i + 1}
                </div>
                <input
                  required
                  type="text"
                  className="input-field"
                  placeholder="e.g. Technical Interview 1"
                  value={round.roundName}
                  onChange={(e) => {
                    const newRounds = [...form.rounds];
                    newRounds[i].roundName = e.target.value;
                    setForm({ ...form, rounds: newRounds });
                  }}
                />
                {form.rounds.length > 1 && i === form.rounds.length - 1 && (
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{
                      padding: "12px",
                      borderColor: "var(--danger-subtle)",
                      color: "var(--danger)",
                    }}
                    onClick={() => {
                      const newRounds = form.rounds.slice(0, -1);
                      setForm({ ...form, rounds: newRounds });
                    }}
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
          {saving ? "Creating Offer..." : "Create Offer & Open Applications"}
        </button>
      </form>
    </div>
  );
};

export default CreateOffer;
