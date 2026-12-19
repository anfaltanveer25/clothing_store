import { useEffect } from 'react';

export default function ConfirmDialog({
  open, title, text, confirmLabel = 'Confirm', onConfirm, onCancel,
}) {
  // Close with the Escape key
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div className="overlay" onClick={onCancel}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        onClick={(e) => e.stopPropagation()} // clicks inside must not close it
      >
        <h3 id="dialog-title">{title}</h3>
        <p>{text}</p>
        <div className="dialog-actions">
          <button className="btn btn-outline btn-sm" onClick={onCancel} autoFocus>
            Cancel
          </button>
          <button className="btn btn-danger btn-sm" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}