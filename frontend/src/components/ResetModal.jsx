import React from "react";
import { RotateCcw, X } from "lucide-react";

export default function ResetModal({ onClose, onConfirm, busy }) {
  return (
    <div className="modal-backdrop">
      <div className="modal-box">
        <div className="modal-header">
          <h3>Reset Live Show Session?</h3>
          <button className="btn btn-secondary btn-sm" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <div className="modal-body">
          <p style={{ fontSize: "0.9rem", color: "var(--vs-blush)" }}>
            This will clear all runtime modifications and restore the in-memory show database to starting presets:
          </p>
          <div className="check-item">
            <RotateCcw size={16} color="#e6007e" style={{ flexShrink: 0, marginTop: 2 }} />
            <span>Live Cue Board: Clears active walks and restores default runway cue queue.</span>
          </div>
          <div className="check-item">
            <RotateCcw size={16} color="#e6007e" style={{ flexShrink: 0, marginTop: 2 }} />
            <span>Angels &amp; Wings: Resets readiness statuses and frees all assigned wings.</span>
          </div>
          <div className="check-item">
            <RotateCcw size={16} color="#e6007e" style={{ flexShrink: 0, marginTop: 2 }} />
            <span>Runway Segments: Restores Act I - Gilded Angels as the initial LIVE preset.</span>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={onConfirm} disabled={busy}>
            {busy ? "Resetting..." : "Reset Session"}
          </button>
        </div>
      </div>
    </div>
  );
}
