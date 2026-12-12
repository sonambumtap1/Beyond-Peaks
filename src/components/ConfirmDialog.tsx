import { useEffect } from 'react';

export interface ConfirmDialogState {
  title: string;
  message: string;
  details?: string[];
  confirmLabel: string;
  tone?: 'primary' | 'danger';
  onConfirm: () => Promise<void> | void;
}

interface ConfirmDialogProps {
  dialog: ConfirmDialogState | null;
  busy: boolean;
  onCancel: () => void;
  onProceed: () => void;
}

export function ConfirmDialog({ dialog, busy, onCancel, onProceed }: ConfirmDialogProps) {
  useEffect(() => {
    if (!dialog || busy) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dialog, busy, onCancel]);

  if (!dialog) return null;

  const isDanger = dialog.tone === 'danger';

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-charcoal/60 backdrop-blur-[2px] p-gutter-md"
      role="presentation"
      onMouseDown={(event) => {
        if (!busy && event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-desc"
        className="w-full max-w-md rounded-lg bg-surface-lowest border border-outline-variant shadow-xl overflow-hidden"
      >
        <div className="p-gutter-lg flex flex-col gap-3">
          <div className="flex items-start gap-3">
            <span
              className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                isDanger
                  ? 'bg-error/10 text-error'
                  : 'bg-primary-container text-on-primary-container'
              }`}
              aria-hidden="true"
            >
              <span className="material-symbols-outlined text-title-lg">
                {isDanger ? 'warning' : 'fact_check'}
              </span>
            </span>
            <div className="min-w-0">
              <h2
                id="confirm-dialog-title"
                className="font-headline text-title-lg text-on-surface leading-snug"
              >
                {dialog.title}
              </h2>
              <p
                id="confirm-dialog-desc"
                className="font-body text-body-md text-on-surface-variant mt-1"
              >
                {dialog.message}
              </p>
            </div>
          </div>

          {dialog.details && dialog.details.length > 0 && (
            <ul className="rounded-md bg-surface-container px-gutter-md py-2.5 flex flex-col gap-1 font-body text-label-sm text-on-surface">
              {dialog.details.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="text-primary font-bold" aria-hidden="true">
                    •
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={busy}
              onClick={onCancel}
              className="px-gutter-md py-2 rounded border border-outline-variant bg-surface-lowest text-on-surface font-label text-label-lg hover:bg-surface-container disabled:opacity-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={onProceed}
              className={`inline-flex items-center gap-2 px-gutter-lg py-2 rounded font-label text-label-lg disabled:opacity-60 transition-colors ${
                isDanger
                  ? 'bg-error text-on-error hover:bg-error/90'
                  : 'bg-primary text-on-primary hover:bg-forest-green/90'
              }`}
            >
              {busy && (
                <span className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
              )}
              <span>{busy ? 'Applying...' : dialog.confirmLabel}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
