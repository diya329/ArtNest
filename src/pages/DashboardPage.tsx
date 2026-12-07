import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Heart,
  Image,
  MessageSquare,
  Plus,
  Trash2,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { ArtworkItem, ParentDashboardData } from '../types/artnest';
import { Sidebar } from '../components/Sidebar';
import { StatisticsCard } from '../components/StatisticsCard';
import { ParentProfileCard } from '../components/ParentProfileCard';
import { NotificationDropdown } from '../components/NotificationDropdown';
import { ArtworkVisual } from '../components/ArtworkVisual';
import { ArtworkDetailModal } from '../components/ArtworkDetailModal';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { LoadingSpinner } from '../components/LoadingSpinner';

export function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [data, setData] = useState<ParentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedArtwork, setSelectedArtwork] = useState<ArtworkItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ArtworkItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await apiRequest<ParentDashboardData>('/api/dashboard');
      setData(res);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate('/auth');
      return;
    }
    if (user.role === 'admin') {
      navigate('/admin');
      return;
    }
    void loadDashboard();
  }, [user, authLoading, navigate, loadDashboard]);

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiRequest(`/api/artworks/${deleteTarget.id}`, { method: 'DELETE' });
      showToast('info', 'Artwork deleted');
      setDeleteTarget(null);
      await loadDashboard();
    } catch (err) {
      showToast('error', 'Delete failed', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setDeleting(false);
    }
  }

  if (authLoading || loading) return <LoadingSpinner label="Loading your family studio..." />;
  if (!data) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        <Sidebar />

        <div className="flex-1 min-w-0 space-y-8">
          {/* Welcome Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#5B3FD9]">Parent Workspace</p>
              <h1 className="font-display text-3xl font-bold text-[#1C1926] mt-0.5">
                Welcome back, {data.profile.fullName.split(' ')[0]}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <NotificationDropdown
                notifications={data.notifications}
                onMarkedRead={() => void loadDashboard()}
              />
              <Link
                to="/upload"
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] text-sm font-semibold text-white bg-[#5B3FD9] hover:bg-[#4930B8] rounded-xl whitespace-nowrap"
              >
                <Upload className="w-4 h-4" />
                <span>Upload Artwork</span>
              </Link>
            </div>
          </div>

          {/* Parent Summary */}
          <ParentProfileCard
            profile={data.profile}
            childrenCount={data.stats.childrenCount}
            artworksCount={data.stats.artworksCount}
            action={
              <Link
                to="/profile"
                className="inline-flex items-center px-4 py-2 min-h-[40px] text-xs font-semibold text-[#5B3FD9] bg-[#F4F0FA] hover:bg-[#EAE3F7] rounded-xl whitespace-nowrap"
              >
                Edit Profile & Children
              </Link>
            }
          />

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatisticsCard
              label="Child Profiles"
              value={data.stats.childrenCount}
              subtitle="Private by default"
              icon={<Users className="w-5 h-5" />}
              tint="lavender"
            />
            <StatisticsCard
              label="Uploaded Artworks"
              value={data.stats.artworksCount}
              subtitle="Family portfolio total"
              icon={<Image className="w-5 h-5" />}
              tint="mint"
            />
            <StatisticsCard
              label="Likes Received"
              value={data.stats.likesReceived}
              subtitle="Across approved pieces"
              icon={<Heart className="w-5 h-5" />}
              tint="peach"
            />
            <StatisticsCard
              label="Pending Approvals"
              value={data.stats.pendingCount}
              subtitle="In moderation queue"
              icon={<Clock className="w-5 h-5" />}
              tint="cream"
            />
          </div>

          {/* Quick Actions */}
          <div className="bg-white border border-[#E6E2EE] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#1C1926]">Quick Actions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
              <Link
                to="/profile?newChild=1"
                className="flex items-center gap-3 p-3.5 rounded-xl bg-[#F4F0FA] hover:bg-[#EAE3F7] text-[#4930B8] text-sm font-semibold transition-colors"
              >
                <UserPlus className="w-4 h-4 shrink-0" />
                <span>Add Child Profile</span>
              </Link>
              <Link
                to="/upload"
                className="flex items-center gap-3 p-3.5 rounded-xl bg-[#EFF8F4] hover:bg-[#DEF2E8] text-[#226B4F] text-sm font-semibold transition-colors"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Upload Artwork</span>
              </Link>
              <Link
                to="/gallery"
                className="flex items-center gap-3 p-3.5 rounded-xl bg-[#FDF3EE] hover:bg-[#FAE6DC] text-[#B84F2A] text-sm font-semibold transition-colors"
              >
                <Image className="w-4 h-4 shrink-0" />
                <span>Explore Gallery</span>
              </Link>
              <Link
                to="/forum"
                className="flex items-center gap-3 p-3.5 rounded-xl bg-[#FEF9EC] hover:bg-[#FCF0D2] text-[#9A6B16] text-sm font-semibold transition-colors"
              >
                <MessageSquare className="w-4 h-4 shrink-0" />
                <span>Join Discussions</span>
              </Link>
            </div>
          </div>

          {/* My Submitted Artworks & Statuses */}
          <div className="bg-white border border-[#E6E2EE] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-xl font-semibold text-[#1C1926]">
                Your Family’s Submissions
              </h2>
              <Link to="/upload" className="text-xs font-semibold text-[#5B3FD9] hover:underline">
                Submit New Piece
              </Link>
            </div>

            {data.myArtworks.length === 0 ? (
              <p className="text-sm text-[#59536A] py-4">
                No artworks uploaded yet. Add a child profile and share their first piece!
              </p>
            ) : (
              <div className="divide-y divide-[#E6E2EE]">
                {data.myArtworks.map((art) => (
                  <div
                    key={art.id}
                    className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <button
                        type="button"
                        onClick={() => setSelectedArtwork(art)}
                        className="w-20 h-16 rounded-xl overflow-hidden border border-[#E6E2EE] shrink-0 bg-[#FAF9F7]"
                      >
                        <ArtworkVisual
                          imageUrl={art.imageUrl}
                          visualPreset={art.visualPreset}
                          title={art.title}
                          category={art.category}
                        />
                      </button>
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => setSelectedArtwork(art)}
                          className="font-display text-base font-semibold text-[#1C1926] hover:text-[#5B3FD9] text-left truncate block"
                        >
                          {art.title}
                        </button>
                        <p className="text-xs text-[#59536A] mt-0.5">
                          {art.artistName} ({art.ageGroup}) · {art.category} ·{' '}
                          <span className="tabular-nums">{art.likesCount} likes</span>
                        </p>
                        <p className="text-xs mt-1 font-medium">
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
                              ? 'Approved (Public)'
                              : art.status === 'rejected'
                                ? 'Needs Update'
                                : 'Pending Moderation'}
                          </span>
                          {art.moderationReason && art.status !== 'approved'
                            ? ` — ${art.moderationReason}`
                            : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setSelectedArtwork(art)}
                        className="px-3 py-1.5 text-xs font-semibold text-[#5B3FD9] bg-[#F4F0FA] rounded-lg hover:bg-[#EAE3F7]"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(art)}
                        aria-label={`Delete ${art.title}`}
                        className="p-2 text-[#59536A] hover:text-[#B91C1C] rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Bottom Grid: Featured Artwork + Challenges + Community + Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Featured + Challenges */}
            <div className="lg:col-span-7 space-y-6">
              {data.featuredArtwork && (
                <div className="bg-white border border-[#E6E2EE] rounded-2xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-lg font-semibold text-[#1C1926]">
                      Community Featured Artwork
                    </h2>
                    <Link to="/gallery" className="text-xs font-semibold text-[#5B3FD9] hover:underline">
                      Open Gallery
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                    <button
                      type="button"
                      onClick={() => setSelectedArtwork(data.featuredArtwork)}
                      className="sm:col-span-5 aspect-[4/3] rounded-xl overflow-hidden border border-[#E6E2EE]"
                    >
                      <ArtworkVisual
                        imageUrl={data.featuredArtwork.imageUrl}
                        visualPreset={data.featuredArtwork.visualPreset}
                        title={data.featuredArtwork.title}
                        category={data.featuredArtwork.category}
                      />
                    </button>
                    <div className="sm:col-span-7 space-y-2">
                      <h3 className="font-display text-lg font-semibold text-[#1C1926]">
                        {data.featuredArtwork.title}
                      </h3>
                      <p className="text-xs text-[#59536A]">
                        by {data.featuredArtwork.artistName} · {data.featuredArtwork.ageGroup} ·{' '}
                        <span className="tabular-nums">{data.featuredArtwork.likesCount} likes</span>
                      </p>
                      <p className="text-sm text-[#59536A] line-clamp-2">
                        {data.featuredArtwork.description}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="bg-white border border-[#E6E2EE] rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-lg font-semibold text-[#1C1926]">
                  Upcoming Creative Challenges
                </h2>
                <div className="space-y-3">
                  {data.challenges.map((chal) => (
                    <div
                      key={chal.id}
                      className="bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <h3 className="text-sm font-semibold text-[#1C1926]">{chal.title}</h3>
                        <p className="text-xs text-[#59536A] mt-1 leading-relaxed">{chal.theme}</p>
                        <p className="text-xs text-[#59536A] mt-1.5 tabular-nums">
                          Due {chal.dueDate} · Suggested: {chal.suggestedCategory} · {chal.participantsCount} families participating
                        </p>
                      </div>
                      <Link
                        to={`/upload?category=${encodeURIComponent(chal.suggestedCategory)}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#5B3FD9] bg-white border border-[#E6E2EE] hover:bg-[#F4F0FA] rounded-xl whitespace-nowrap shrink-0"
                      >
                        <span>Join Challenge</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Discussions + Recent Activity */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-[#E6E2EE] rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-[#1C1926]">
                    Parent Discussions
                  </h2>
                  <Link to="/forum" className="text-xs font-semibold text-[#5B3FD9] hover:underline">
                    View Forum
                  </Link>
                </div>
                <ul className="divide-y divide-[#E6E2EE]">
                  {data.recentDiscussions.map((disc) => (
                    <li key={disc.id} className="py-3 first:pt-0 last:pb-0">
                      <Link to="/forum" className="block group">
                        <p className="text-sm font-semibold text-[#1C1926] group-hover:text-[#5B3FD9] line-clamp-2">
                          {disc.title}
                        </p>
                        <p className="text-xs text-[#59536A] mt-1 tabular-nums">
                          {disc.category} · {disc.commentsCount} replies
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-white border border-[#E6E2EE] rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-lg font-semibold text-[#1C1926]">Recent Activity</h2>
                {data.notifications.length === 0 ? (
                  <p className="text-xs text-[#59536A]">No recent updates yet.</p>
                ) : (
                  <ul className="space-y-3">
                    {data.notifications.slice(0, 5).map((notif) => (
                      <li key={notif.id} className="text-xs space-y-0.5">
                        <p className="font-semibold text-[#1C1926]">{notif.title}</p>
                        <p className="text-[#59536A] leading-relaxed">{notif.message}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <ArtworkDetailModal
        artwork={selectedArtwork}
        onClose={() => setSelectedArtwork(null)}
        onArtworkUpdated={() => void loadDashboard()}
      />

      <ConfirmationModal
        open={Boolean(deleteTarget)}
        title="Delete Artwork Submission"
        message={`Are you sure you want to delete "${deleteTarget?.title || ''}"? This removes it from your family portfolio and gallery.`}
        confirmLabel="Delete Artwork"
        destructive
        busy={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
