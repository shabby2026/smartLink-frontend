import { useState } from "react";
import "./CreateLinkModal.css";
import "./ConfirmDialog.css";

// Generic "are you sure?" modal — used anywhere a destructive or
// hard-to-undo action (deactivate, reset password, delete) needs a
// confirmation step before `onConfirm` runs.
const ConfirmDialog = ({ title, body, confirmLabel = "Confirm", tone = "default", onConfirm, onClose }) => {
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box confirm-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <p className="modal-title">{title}</p>
            {body && <p className="modal-sub confirm-body">{body}</p>}
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-actions confirm-actions">
          <button type="button" className="btn-ghost" onClick={onClose} disabled={loading}>Cancel</button>
          <button
            type="button"
            className={tone === "danger" ? "btn-danger" : "btn-primary"}
            onClick={handleConfirm}
            disabled={loading}
          >
            {loading ? "Working..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
