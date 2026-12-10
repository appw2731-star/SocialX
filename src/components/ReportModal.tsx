import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Translations } from '../i18n/translations';

interface ReportModalProps {
  t: Translations;
  targetLabel: string;
  onClose: () => void;
  onSubmit: (reason: string, details: string) => Promise<void>;
}

const PRESET_REASONS = ['Spam or misleading', 'Harassment or hate speech', 'Inappropriate media', 'Impersonation'];

export const ReportModal: React.FC<ReportModalProps> = ({ t, targetLabel, onClose, onSubmit }) => {
  const [reason, setReason] = useState(PRESET_REASONS[0]);
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await onSubmit(reason, details);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <dialog
        open
        aria-label={t.common.reportReason}
        className="relative w-full max-w-md rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] text-slate-900 dark:text-slate-100 p-6 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold truncate">{targetLabel}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-white/5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="report-reason" className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
              {t.common.reportReason}
            </label>
            <select
              id="report-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm"
            >
              {PRESET_REASONS.map((r) => (
                <option key={r} value={r} className="bg-white dark:bg-[#0c0f18]">
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="report-details" className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
              {t.common.reportDetails}
            </label>
            <textarea
              id="report-details"
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm"
            />
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-sm font-medium"
            >
              {t.feed.cancel}
            </button>
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-500 disabled:opacity-60"
            >
              {t.common.submit}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
};
