import { useState } from 'react';
import { Flag, X } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useToast } from '../context/ToastContext';
import type { ReportContentType } from '../types/artnest';

interface ReportModalProps {
  open: boolean;
  contentType: ReportContentType;
  contentId: string;
  targetTitle: string;
  onClose: () => void;
}

const REPORT_REASONS = [
  'Personal child info exposed (name, school, location)',
  'Inappropriate or unsafe content',
  'Spam or commercial promotion',
  'Disrespectful comment',
  'Other community guideline concern',
];

export function ReportModal({ open, contentType, contentId, targetTitle, onClose }: ReportModalProps) {
  const { showToast } = useToast();
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiRequest('/api/reports', {
        method: 'POST',
        body: JSON.stringify({ contentType, contentId, reason, description }),
      });
      showToast('success', 'Report submitted', 'Thank you for helping keep ArtNest safe for families.');
      setDescription('');
      onClose();
    } catch (err) {
      showToast('error', 'Unable to submit report', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1926]/40 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
    >
      <div className="bg-white border border-[#E6E2EE] rounded-2xl max-w-md w-full p-6 shadow-lg">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Flag className="w-5 h-5 text-[#D96B43]" aria-hidden="true" />
            <h3 id="report-modal-title" className="font-display text-lg font-semibold text-[#1C1926]">
              Report Content
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close report dialog"
            className="p-1.5 text-[#59536A] hover:text-[#1C1926] rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-[#59536A] mt-2">
          Reporting: <span className="font-medium text-[#1C1926]">{targetTitle}</span>
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="report-reason" className="block text-sm font-medium text-[#1C1926] mb-1.5">
              Reason for report
            </label>
            <select
              id="report-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl text-[#1C1926] focus:outline-none focus:border-[#5B3FD9]"
            >
              {REPORT_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="report-details" className="block text-sm font-medium text-[#1C1926] mb-1.5">
              Additional notes for moderators
            </label>
            <textarea
              id="report-details"
              rows={3}
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Share any context that will help our safety team review this quickly..."
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl text-[#1C1926] focus:outline-none focus:border-[#5B3FD9]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 min-h-[42px] text-sm font-medium text-[#1C1926] bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl hover:bg-[#F4F0FA]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2.5 min-h-[42px] text-sm font-semibold text-white bg-[#D96B43] hover:bg-[#BF5933] rounded-xl disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
