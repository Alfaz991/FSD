import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function ConfirmModal({ report, busy, onCancel, onConfirm }) {
  useEffect(() => {
    if (!report) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !busy) onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [report, busy, onCancel]);

  if (!report) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onCancel();
      }}
    >
      <div className="modal-card">
        <button
          type="button"
          className="modal-close"
          onClick={onCancel}
          disabled={busy}
          aria-label="Close confirmation dialog"
        >
          <X size={18} />
        </button>

        <div className="modal-icon" aria-hidden="true">
          <AlertTriangle size={22} />
        </div>

        <h3 id="confirm-modal-title" className="modal-title">
          Remove this report?
        </h3>
        <p className="modal-body">
          You are about to permanently remove the <strong>{report.reportType.toLowerCase()}</strong>{' '}
          listing for <strong>&ldquo;{report.itemName}&rdquo;</strong>. Only do this if the item has
          been returned or is no longer needed.
        </p>

        <div className="modal-actions">
          <button type="button" className="btn-ghost" onClick={onCancel} disabled={busy}>
            Keep Listing
          </button>
          <button type="button" className="btn-danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Removing…' : 'Yes, Delete Report'}
          </button>
        </div>
      </div>
    </div>
  );
}
