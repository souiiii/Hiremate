import React from "react";
import { Clock, AlertCircle } from "lucide-react";

const ApprovalPending = ({ approved }) => {
  const isDenied = approved === "denied";
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "60vh",
        gap: "24px",
        textAlign: "center",
        padding: "40px",
      }}
    >
      <div
        style={{
          width: "80px",
          height: "80px",
          borderRadius: "50%",
          background: isDenied
            ? "var(--danger-subtle)"
            : "var(--warning-subtle)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {isDenied ? (
          <AlertCircle size={40} color="var(--danger)" />
        ) : (
          <Clock size={40} color="var(--warning)" />
        )}
      </div>

      <div>
        <h2 style={{ fontSize: "1.6rem", marginBottom: "8px" }}>
          {isDenied ? "Account Denied" : "Approval Pending"}
        </h2>
        <p style={{ maxWidth: "420px", lineHeight: 1.7 }}>
          {isDenied
            ? "Your recruiter account has been denied by the administrator. Please contact support if you believe this is a mistake."
            : "Your recruiter account is awaiting administrator approval. You'll be able to access the recruiter dashboard once approved. Please check back later."}
        </p>
      </div>

      <div
        style={{
          padding: "16px 24px",
          background: isDenied
            ? "var(--danger-subtle)"
            : "var(--warning-subtle)",
          border: `1px solid ${isDenied ? "rgba(239,68,68,0.3)" : "rgba(245,158,11,0.3)"}`,
          borderRadius: "var(--radius-md)",
          fontSize: "0.85rem",
          color: isDenied ? "var(--danger)" : "var(--warning)",
        }}
      >
        Status: <strong>{isDenied ? "Denied" : "Pending Review"}</strong>
      </div>
    </div>
  );
};

export default ApprovalPending;
