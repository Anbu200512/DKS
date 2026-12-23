import { useState } from 'react';

export default function PromptModal(props) {
  return props.open ? <PromptDialog key={String(props.initialValue || '')} {...props} /> : null;
}

function PromptDialog({ title, label, initialValue = '', placeholder = '', confirmLabel = 'Save', onConfirm, onClose, loading }) {
  const [value, setValue] = useState(initialValue);
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/35 p-4" onClick={onClose}>
      <form role="dialog" aria-modal="true" aria-labelledby="prompt-dialog-title" className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); onConfirm(value); }}>
        <p id="prompt-dialog-title" className="text-lg font-semibold text-ink">{title}</p>
        {label && <label htmlFor="prompt-dialog-input" className="mt-3 block text-sm text-muted">{label}</label>}
        <input id="prompt-dialog-input" autoFocus value={value} onChange={(e) => setValue(e.target.value)} placeholder={placeholder} className="mt-2 w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent" />
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} disabled={loading} className="rounded-lg border border-line px-4 py-2 text-sm text-muted hover:bg-surface disabled:opacity-50">Cancel</button>
          <button type="submit" disabled={loading} className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{loading ? 'Saving...' : confirmLabel}</button>
        </div>
      </form>
    </div>
  );
}
