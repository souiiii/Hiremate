import React, { useEffect, useState } from "react";
import { apiFetch } from "../../api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  AlertCircle,
} from "lucide-react";

const UpcomingOffers = () => {
  const { user } = useAuth();
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    apiFetch("/offers/eligible")
      .then(setOffers)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  // Placed students: backend returns empty list, but show message anyway
  const isPlaced = !!user?.placedOfferId;

  const handleApply = async (offer, roleId) => {
    setApplying(offer._id);
    setError("");
    try {
      await apiFetch(`/offers/${offer._id}/apply`, {
        method: "POST",
        body: JSON.stringify({ roleId }),
      });
      load();
      navigate("/student");
    } catch (e) {
      setError(e.message);
    } finally {
      setApplying(null);
    }
  };

  const handleWithdraw = async (offerId) => {
    setApplying(offerId);
    setError("");
    try {
      await apiFetch(`/offers/${offerId}/withdraw`, { method: "PATCH" });
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setApplying(null);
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
        Loading offers...
      </div>
    );

  return (
    <div className="animate-fade-in" style={{ display: "grid", gap: "24px" }}>
      <div>
        <h1 style={{ fontSize: "1.8rem", marginBottom: "4px" }}>
          Upcoming Offers
        </h1>
        <p>
          Showing offers you are eligible for · {user?.branch} · CGPA{" "}
          {user?.cgpa}
        </p>
      </div>

      {isPlaced && (
        <div
          style={{
            padding: "20px",
            background: "var(--success-subtle)",
            border: "1px solid rgba(16,185,129,0.3)",
            borderRadius: "var(--radius-md)",
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <CheckCircle2 size={20} color="var(--success)" />
          <span style={{ color: "var(--success)", fontWeight: 500 }}>
            Congratulations! You have been placed. Upcoming offers are no longer
            visible.
          </span>
        </div>
      )}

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

      {!isPlaced && offers.length === 0 && !loading && (
        <div
          className="glass-panel"
          style={{ padding: "60px 40px", textAlign: "center" }}
        >
          <Briefcase size={48} style={{ opacity: 0.2, marginBottom: "16px" }} />
          <h3 style={{ marginBottom: "8px" }}>No Eligible Offers</h3>
          <p>
            There are no open offers matching your branch and CGPA at this time.
          </p>
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
          gap: "20px",
        }}
      >
        {offers.map((offer) => (
          <OfferCard
            key={offer._id}
            offer={offer}
            onApply={handleApply}
            onWithdraw={handleWithdraw}
            applying={applying}
            onViewDashboard={() => navigate(`/student/dashboard/${offer._id}`)}
          />
        ))}
      </div>
    </div>
  );
};

const OfferCard = ({
  offer,
  onApply,
  onWithdraw,
  applying,
  onViewDashboard,
}) => {
  const [selectedRole, setSelectedRole] = useState(offer.roles?.[0]?._id || "");
  const isBusy = applying === offer._id;
  const deadline = new Date(offer.deadline);
  const isExpired = new Date() > deadline;

  const branchRule = offer.cgpaReq?.find((r) => r.branch) || {};

  return (
    <div
      className="glass-panel"
      style={{
        padding: "24px",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <div>
          <h3 style={{ fontSize: "1.05rem", marginBottom: "4px" }}>
            {offer.DriveName}
          </h3>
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
            <span>{offer.companyId?.name}</span>
            <span>·</span>
            <span
              className={`badge ${offer.companyId?.companyType === "TECH" ? "badge-primary" : "badge-warning"}`}
              style={{ fontSize: "0.65rem" }}
            >
              {offer.companyId?.companyType}
            </span>
          </div>
        </div>
        {offer.status === "open" && !isExpired ? (
          <span className="badge badge-success" style={{ fontSize: "0.65rem" }}>
            Open
          </span>
        ) : (
          <span className="badge badge-danger" style={{ fontSize: "0.65rem" }}>
            Closed
          </span>
        )}
      </div>

      <p style={{ fontSize: "0.85rem", lineHeight: 1.5 }}>{offer.offerDesc}</p>

      {/* Deadline */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "6px",
          fontSize: "0.82rem",
          color: isExpired ? "var(--danger)" : "var(--text-secondary)",
        }}
      >
        <Clock size={13} />
        <span>Deadline: {deadline.toLocaleDateString()}</span>
        {isExpired && (
          <span style={{ color: "var(--danger)", fontWeight: 600 }}>
            (Expired)
          </span>
        )}
      </div>

      {/* Eligibility */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
        {offer.cgpaReq?.map((r, i) => (
          <span
            key={i}
            style={{
              fontSize: "0.75rem",
              padding: "3px 8px",
              borderRadius: "var(--radius-full)",
              background: "var(--bg-tertiary)",
              border: "1px solid var(--border-color)",
              color: "var(--text-secondary)",
            }}
          >
            {r.branch} ≥ {r.cgpa}
          </span>
        ))}
      </div>

      {/* Role Selector */}
      {!offer.alreadyApplied && offer.roles?.length > 0 && (
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Choose Role</label>
          <select
            className="input-field"
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            style={{ appearance: "none" }}
          >
            {offer.roles.map((r) => (
              <option
                key={r._id}
                value={r._id}
                style={{ background: "var(--bg-primary)" }}
              >
                {r.roleName}
              </option>
            ))}
          </select>
        </div>
      )}

      {offer.alreadyApplied && (
        <div style={{ fontSize: "0.82rem", color: "var(--text-secondary)" }}>
          Applied for:{" "}
          <strong>
            {offer.roles?.find((r) => r._id === offer.appliedRoleId?.toString())
              ?.roleName || "—"}
          </strong>
        </div>
      )}

      {/* Actions */}
      <div style={{ display: "flex", gap: "10px", marginTop: "4px" }}>
        {offer.alreadyApplied ? (
          <>
            <button
              className="btn-secondary"
              style={{
                flex: 1,
                fontSize: "0.85rem",
                padding: "10px",
                borderColor: "var(--danger-subtle)",
                color: "var(--danger)",
              }}
              onClick={() => onWithdraw(offer._id)}
              disabled={isBusy}
            >
              {isBusy ? "Withdrawing..." : "Withdraw"}
            </button>
            <button
              className="btn-primary"
              style={{ flex: 1, fontSize: "0.85rem", padding: "10px" }}
              onClick={onViewDashboard}
            >
              View Progress
            </button>
          </>
        ) : (
          <button
            className="btn-primary"
            style={{ flex: 1, fontSize: "0.85rem", padding: "10px" }}
            onClick={() => onApply(offer, selectedRole)}
            disabled={isBusy || isExpired}
          >
            {isBusy ? "Applying..." : "Apply Now"}
          </button>
        )}
      </div>
    </div>
  );
};

export default UpcomingOffers;
