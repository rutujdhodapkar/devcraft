import React, { useState } from "react";
import { createCheckoutSession } from "../services/data";

const AMOUNT_NORMAL = 200;
const AMOUNT_REFERRAL = 170;

export default function StripeCheckout({
  enrollmentId,
  userId,
  email,
  name,
  hasMatchedReferral,
}) {
  const [selectedPlan, setSelectedPlan] = useState(
    hasMatchedReferral ? "referral" : "normal",
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePay = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await createCheckoutSession({
        plan: selectedPlan,
        enrollmentId,
        userId,
        email,
        name,
      });

      if (result.url) {
        window.location.href = result.url;
      } else {
        setError("Failed to create payment session. Please try again.");
      }
    } catch (err) {
      setError(err.message || "Payment failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        border: "2px solid #000",
        padding: "1.5rem",
        background: "#fff",
        marginTop: "1rem",
      }}
    >
      <h5
        style={{
          fontSize: "0.95rem",
          fontWeight: 800,
          textTransform: "uppercase",
          marginBottom: "0.75rem",
        }}
      >
        Choose Payment Method
      </h5>

      <p
        style={{
          fontSize: "0.85rem",
          color: "#555",
          marginBottom: "1rem",
          lineHeight: "1.5",
        }}
      >
        Pay securely via Stripe (Credit/Debit Card or UPI) to unlock your
        Internship Completion Certificate.
      </p>

      {hasMatchedReferral && (
        <div
          style={{
            display: "flex",
            gap: "0.75rem",
            marginBottom: "1.25rem",
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            onClick={() => setSelectedPlan("referral")}
            style={{
              flex: 1,
              minWidth: "160px",
              padding: "1rem",
              border: `2px solid ${selectedPlan === "referral" ? "#000" : "#ddd"}`,
              background:
                selectedPlan === "referral" ? "#EBFCEF" : "#fff",
              cursor: "pointer",
              textAlign: "center",
              fontWeight: selectedPlan === "referral" ? 800 : 400,
            }}
          >
            <div style={{ fontSize: "0.72rem", textTransform: "uppercase", color: "#888", marginBottom: "0.3rem" }}>
              Referral Price
            </div>
            <div style={{ fontSize: "1.5rem", fontWeight: 900, color: "#34A853" }}>
              ₹{AMOUNT_REFERRAL}
            </div>
          </button>
          <button
            type="button"
            onClick={() => setSelectedPlan("normal")}
            style={{
              flex: 1,
              minWidth: "160px",
              padding: "1rem",
              border: `2px solid ${selectedPlan === "normal" ? "#000" : "#ddd"}`,
              background:
                selectedPlan === "normal" ? "#E3F2FD" : "#fff",
              cursor: "pointer",
              textAlign: "center",
              fontWeight: selectedPlan === "normal" ? 800 : 400,
            }}
          >
            <div style={{ fontSize: "0.72rem", textTransform: "uppercase", color: "#888", marginBottom: "0.3rem" }}>
              Standard Price
            </div>
            <div style={{ fontSize: "1.5rem", fontWeight: 900, color: "#000" }}>
              ₹{AMOUNT_NORMAL}
            </div>
          </button>
        </div>
      )}

      {!hasMatchedReferral && (
        <div
          style={{
            fontSize: "1.2rem",
            fontWeight: 900,
            marginBottom: "1rem",
            padding: "0.75rem",
            background: "#f5f5f5",
            border: "1px solid #ddd",
            textAlign: "center",
          }}
        >
          Amount: ₹{AMOUNT_NORMAL}
        </div>
      )}

      {error && (
        <div
          style={{
            padding: "0.75rem 1rem",
            background: "#FFF5F5",
            border: "2px solid #EA4335",
            color: "#EA4335",
            fontSize: "0.85rem",
            fontWeight: 700,
            marginBottom: "1rem",
          }}
        >
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={handlePay}
        disabled={loading}
        className="btn-sharp"
        style={{
          padding: "0.75rem 2rem",
          fontSize: "1rem",
          fontWeight: 800,
          background: loading ? "#ccc" : "#000",
          color: "#fff",
          border: "2px solid #000",
          cursor: loading ? "not-allowed" : "pointer",
          width: "100%",
          textTransform: "uppercase",
          letterSpacing: "1px",
        }}
      >
        {loading ? "Redirecting to Payment..." : `Pay ₹${selectedPlan === "referral" ? AMOUNT_REFERRAL : AMOUNT_NORMAL} via Stripe`}
      </button>
    </div>
  );
}
