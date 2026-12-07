import { useEffect, useState } from 'react';
import { Flag, Heart, ShieldCheck, X } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { ArtworkComment, ArtworkItem } from '../types/artnest';
import { ArtworkVisual } from './ArtworkVisual';
import { CommentSection } from './CommentSection';
import { ReportModal } from './ReportModal';

interface ArtworkDetailModalProps {
  artwork: ArtworkItem | null;
  onClose: () => void;
  onArtworkUpdated: (updated: ArtworkItem) => void;
}

export function ArtworkDetailModal({ artwork, onClose, onArtworkUpdated }: ArtworkDetailModalProps) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [detail, setDetail] = useState<(ArtworkItem & { comments: ArtworkComment[] }) | null>(null);
  const [loading, setLoading] = useState(false);
  const [reportTarget, setReportTarget] = useState<{
    type: 'artwork' | 'artwork_comment';
    id: string;
    title: string;
  } | null>(null);

  useEffect(() => {
    if (!artwork) {
      setDetail(null);
      return;
    }
    let active = true;
    setLoading(true);
    apiRequest<{ artwork: ArtworkItem & { comments: ArtworkComment[] } }>(`/api/artworks/${artwork.id}`)
      .then((res) => {
        if (active) setDetail(res.artwork);
      })
      .catch(() => {
        if (active) setDetail({ ...artwork, comments: [] });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [artwork]);

  if (!artwork) return null;
  const activeArt = detail || { ...artwork, comments: [] };

  async function handleLike() {
    if (!user) {
      showToast('info', 'Parent sign-in required', 'Please sign in to like artworks.');
      return;
    }
    try {
      const res = await apiRequest<{ liked: boolean; likesCount: number }>(
        `/api/artworks/${activeArt.id}/like`,
        { method: 'POST' }
      );
      const updated = { ...activeArt, likedByMe: res.liked, likesCount: res.likesCount };
      setDetail(updated);
      onArtworkUpdated(updated);
    } catch (err) {
      showToast('error', 'Unable to update like', err instanceof Error ? err.message : 'Try again.');
    }
  }

  async function handleAddComment(comment: string) {
    try {
      const res = await apiRequest<{ comment: ArtworkComment }>(`/api/artworks/${activeArt.id}/comments`, {
        method: 'POST',
        body: JSON.stringify({ comment }),
      });
      const updated = {
        ...activeArt,
        commentsCount: activeArt.commentsCount + 1,
        comments: [...activeArt.comments, res.comment],
      };
      setDetail(updated);
      onArtworkUpdated(updated);
      showToast('success', 'Comment posted');
    } catch (err) {
      showToast('error', 'Could not post comment', err instanceof Error ? err.message : 'Try again.');
    }
  }

  async function handleDeleteComment(commentId: string) {
    try {
      await apiRequest(`/api/artworks/${activeArt.id}/comments/${commentId}`, { method: 'DELETE' });
      const updated = {
        ...activeArt,
        commentsCount: Math.max(0, activeArt.commentsCount - 1),
        comments: activeArt.comments.filter((c) => c.id !== commentId),
      };
      setDetail(updated);
      onArtworkUpdated(updated);
      showToast('info', 'Comment removed');
    } catch (err) {
      showToast('error', 'Could not delete comment', err instanceof Error ? err.message : 'Try again.');
    }
  }

  return (
    <>
      <div
        className="fixed inset-0 z-40 flex items-center justify-center bg-[#1C1926]/50 backdrop-blur-[2px] p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="artwork-detail-title"
      >
        <div className="bg-white border border-[#E6E2EE] rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
          <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm px-6 py-4 border-b border-[#E6E2EE] flex items-center justify-between gap-4">
            <div className="min-w-0">
              <h2 id="artwork-detail-title" className="font-display text-xl font-semibold text-[#1C1926] truncate">
                {activeArt.title}
              </h2>
              <p className="text-xs text-[#59536A] mt-0.5">
                {activeArt.category} · {activeArt.ageGroup} · Created by {activeArt.artistName}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close artwork details"
              className="p-2 text-[#59536A] hover:text-[#1C1926] rounded-xl border border-[#E6E2EE]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#E6E2EE] bg-[#F4F0FA]">
                <ArtworkVisual
                  imageUrl={activeArt.imageUrl}
                  visualPreset={activeArt.visualPreset}
                  title={activeArt.title}
                  category={activeArt.category}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleLike}
                  disabled={activeArt.status !== 'approved'}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl text-sm font-semibold transition-colors tabular-nums disabled:opacity-50 ${
                    activeArt.likedByMe
                      ? 'bg-[#FDF3EE] text-[#D96B43] border border-[#F5CDBB]'
                      : 'bg-[#FAF9F7] text-[#1C1926] border border-[#E6E2EE] hover:bg-[#F4F0FA]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${activeArt.likedByMe ? 'fill-[#D96B43]' : ''}`} />
                  <span>{activeArt.likedByMe ? 'Appreciated' : 'Appreciate'} ({activeArt.likesCount})</span>
                </button>

                {user && activeArt.status === 'approved' && (
                  <button
                    type="button"
                    onClick={() =>
                      setReportTarget({
                        type: 'artwork',
                        id: activeArt.id,
                        title: activeArt.title,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-[#59536A] hover:text-[#D96B43] rounded-xl"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>Report Artwork</span>
                  </button>
                )}
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-xs font-semibold text-[#59536A] uppercase tracking-wider">
                  Story & Inspiration
                </h3>
                <p className="text-sm text-[#1C1926] mt-2 leading-relaxed">{activeArt.description}</p>
                {activeArt.inspiration && (
                  <p className="text-xs text-[#59536A] mt-3 bg-[#EFF8F4] border border-[#D4ECE0] rounded-xl px-3.5 py-2.5">
                    <span className="font-semibold text-[#226B4F]">Inspiration:</span> {activeArt.inspiration}
                  </p>
                )}
              </div>

              <div className="bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-[#59536A]">
                <ShieldCheck className="w-4 h-4 text-[#226B4F] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Shared safely by parent guardian <strong className="text-[#1C1926]">{activeArt.parentDisplay}</strong>. Full names, schools, and locations are never publicly disclosed.
                </span>
              </div>

              {loading ? (
                <p className="text-xs text-[#59536A]">Loading comments...</p>
              ) : activeArt.status === 'approved' ? (
                <CommentSection
                  comments={activeArt.comments}
                  onSubmitComment={handleAddComment}
                  onDeleteComment={handleDeleteComment}
                  onReportComment={(c) =>
                    setReportTarget({
                      type: 'artwork_comment',
                      id: c.id,
                      title: `Comment by ${c.authorName}`,
                    })
                  }
                />
              ) : (
                <p className="text-xs text-[#9A6B16] bg-[#FEF9EC] border border-[#F6E4B4] rounded-xl p-3.5">
                  Status: <strong className="capitalize">{activeArt.status}</strong>
                  {activeArt.moderationReason ? ` — ${activeArt.moderationReason}` : ''}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <ReportModal
        open={Boolean(reportTarget)}
        contentType={reportTarget?.type || 'artwork'}
        contentId={reportTarget?.id || ''}
        targetTitle={reportTarget?.title || ''}
        onClose={() => setReportTarget(null)}
      />
    </>
  );
}
