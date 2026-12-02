import React, { useEffect, useState } from "react";
import { CheckCircle2, AlertTriangle, X } from "lucide-react";
import { api } from "../api";

export default function DispatchModal({ look, onClose, onConfirm }) {
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .checkDispatch(look.id)
      .then((res) => {
        if (active) setEvaluation(res);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [look.id]);

  return (
    <div className="modal-backdrop">
      <div className="modal-box">
        <div className="modal-header">
          <h3>Pre-Flight Runway Safety Check: {look.angel_name}</h3>
          <button className="btn btn-secondary btn-sm" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          {loading && <p style={{ color: "var(--vs-muted)" }}>Running multi-entity safety checks...</p>}
          {error && <div className="check-item fail">{error}</div>}
          {evaluation &&
            evaluation.checks.map((check) => (
              <div
                key={check.key}
                className={`check-item ${check.passed ? "pass" : "fail"}`}
              >
                {check.passed ? (
                  <CheckCircle2 size={18} color="#10b981" style={{ flexShrink: 0, marginTop: 2 }} />
                ) : (
                  <AlertTriangle size={18} color="#ef4444" style={{ flexShrink: 0, marginTop: 2 }} />
                )}
                <span>{check.label}</span>
              </div>
            ))}
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>
            Hold
          </button>
          <button
            className="btn btn-primary"
            disabled={!evaluation?.can_dispatch}
            onClick={() => onConfirm(look.id)}
          >
            Dispatch to Runway
          </button>
        </div>
      </div>
    </div>
  );
}
