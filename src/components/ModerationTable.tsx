import { useState } from 'react';
import { Check, X, Eye } from 'lucide-react';
import type { ArtworkItem } from '../types/artnest';
import { ArtworkVisual } from './ArtworkVisual';

interface ModerationTableProps {
  artworks: ArtworkItem[];
  onModerate: (artworkId: string, status: 'approved' | 'rejected', reason: string) => Promise<void>;
}

export function ModerationTable({ artworks, onModerate }: ModerationTableProps) {
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [previewArt, setPreviewArt] = useState<ArtworkItem | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = artworks.filter((a) => (filterStatus === 'all' ? true : a.status === filterStatus));

  async function handleApprove(art: ArtworkItem) {
    setBusyId(art.id);
    try {
      await onModerate(art.id, 'approved', 'Verified safe and approved for public gallery.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleRejectSubmit(art: ArtworkItem) {
    if (rejectReason.trim().length < 4) return;
    setBusyId(art.id);
    try {
      await onModerate(art.id, 'rejected', rejectReason.trim());
      setRejectingId(null);
      setRejectReason('');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-[#F4F0FA] rounded-xl">
          {(['pending', 'approved', 'rejected', 'all'] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilterStatus(status)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg capitalize transition-colors ${
                filterStatus === status
                  ? 'bg-white text-[#1C1926] shadow-xs'
                  : 'text-[#59536A] hover:text-[#1C1926]'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
        <span className="text-xs text-[#59536A] tabular-nums">
          Showing {filtered.length} {filtered.length === 1 ? 'submission' : 'submissions'}
        </span>
      </div>

      <div className="bg-white border border-[#E6E2EE] rounded-2xl overflow-hidden">
        {filtered.length === 0 ? (
          <p className="p-8 text-sm text-center text-[#59536A]">
            No artworks in the {filterStatus} queue.
          </p>
        ) : (
          <div className="divide-y divide-[#E6E2EE]">
            {filtered.map((art) => (
              <div key={art.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-5">
                <div className="flex items-start gap-4 min-w-0">
                  <button
                    type="button"
                    onClick={() => setPreviewArt(art)}
                    className="w-24 h-20 rounded-xl overflow-hidden border border-[#E6E2EE] shrink-0 bg-[#FAF9F7]"
                    aria-label={`Preview ${art.title}`}
                  >
                    <ArtworkVisual
                      imageUrl={art.imageUrl}
                      visualPreset={art.visualPreset}
                      title={art.title}
                      category={art.category}
                    />
                  </button>

                  <div className="min-w-0">
                    <h4 className="font-display text-base font-semibold text-[#1C1926] truncate">
                      {art.title}
                    </h4>
                    <p className="text-xs text-[#59536A] mt-0.5">
                      {art.category} · {art.ageGroup} · Artist: {art.artistName} · Parent: {art.parentDisplay}
                    </p>
                    <p className="text-xs text-[#433E52] mt-1.5 line-clamp-2">{art.description}</p>
                    <p className="text-xs mt-1.5 font-medium">
                      Status:{' '}
                      <span
                        className={
                          art.status === 'approved'
                            ? 'text-[#15803D]'
                            : art.status === 'rejected'
                              ? 'text-[#B91C1C]'
                              : 'text-[#B45309]'
                        }
                      >
                        {art.status === 'approved'
                          ? 'Approved'
                          : art.status === 'rejected'
                            ? 'Rejected'
                            : 'Pending Review'}
                      </span>
                      {art.moderationReason ? ` — ${art.moderationReason}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreviewArt(art)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-medium text-[#1C1926] bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl hover:bg-[#F4F0FA]"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Preview</span>
                  </button>

                  {art.status !== 'approved' && (
                    <button
                      type="button"
                      disabled={busyId === art.id}
                      onClick={() => handleApprove(art)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-semibold text-white bg-[#226B4F] hover:bg-[#19533D] rounded-xl disabled:opacity-60"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                  )}

                  {art.status !== 'rejected' && (
                    <button
                      type="button"
                      disabled={busyId === art.id}
                      onClick={() => {
                        setRejectingId(art.id);
                        setRejectReason('');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-semibold text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] hover:bg-[#FEE2E2] rounded-xl disabled:opacity-60"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {rejectingId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1926]/40 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E6E2EE] rounded-2xl max-w-md w-full p-6 shadow-lg space-y-4">
            <h4 className="font-display text-lg font-semibold text-[#1C1926]">
              Provide Moderation Reason
            </h4>
            <p className="text-xs text-[#59536A]">
              Explain clearly why this artwork is not approved so the parent can re-upload safely.
            </p>
            <textarea
              rows={3}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g., Visible school badge in background; please crop or retake photo."
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl focus:outline-none focus:border-[#5B3FD9]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectingId(null)}
                className="px-4 py-2 text-xs font-medium text-[#1C1926] bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={rejectReason.trim().length < 4}
                onClick={() => {
                  const target = artworks.find((a) => a.id === rejectingId);
                  if (target) void handleRejectSubmit(target);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#B91C1C] rounded-xl disabled:opacity-50"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {previewArt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1926]/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E6E2EE] rounded-2xl max-w-2xl w-full p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h4 className="font-display text-xl font-semibold text-[#1C1926]">{previewArt.title}</h4>
                <p className="text-xs text-[#59536A]">
                  {previewArt.category} · {previewArt.ageGroup} · Artist: {previewArt.artistName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewArt(null)}
                aria-label="Close preview"
                className="p-2 text-[#59536A] hover:text-[#1C1926] rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#E6E2EE] bg-[#FAF9F7]">
              <ArtworkVisual
                imageUrl={previewArt.imageUrl}
                visualPreset={previewArt.visualPreset}
                title={previewArt.title}
                category={previewArt.category}
              />
            </div>
            <p className="text-sm text-[#1C1926]">{previewArt.description}</p>
          </div>
        </div>
      )}
    </div>
  );
}
