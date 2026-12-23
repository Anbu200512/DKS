export default function ConfirmModal({ open, title = 'Confirm', message, confirmLabel = 'Confirm', tone = 'danger', onConfirm, onClose, loading }) {
  if (!open) return null;
  const btn = tone === 'danger' ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-accent hover:opacity-90 text-white';
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/35 p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <p className="text-lg font-semibold text-ink">{title}</p>
        {message && <p className="mt-2 text-sm text-muted">{message}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={onClose} disabled={loading} className="rounded-lg border border-line px-4 py-2 text-sm text-muted hover:bg-surface disabled:opacity-50">Cancel</button>
          <button onClick={onConfirm} disabled={loading} className={`rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-50 ${btn}`}>{loading ? 'Please wait...' : confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}