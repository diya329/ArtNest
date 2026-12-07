import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Flag,
  Heart,
  Image,
  ShieldAlert,
  Trash2,
  UserCheck,
  UserX,
  Users,
  XCircle,
} from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { AdminOverviewData } from '../types/artnest';
import { AdminSidebar } from '../components/AdminSidebar';
import type { AdminTab } from '../components/AdminSidebar';
import { StatisticsCard } from '../components/StatisticsCard';
import { ModerationTable } from '../components/ModerationTable';
import { LoadingSpinner } from '../components/LoadingSpinner';

export function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadOverview = useCallback(async () => {
    try {
      const res = await apiRequest<AdminOverviewData>('/api/admin/overview');
      setData(res);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== 'admin') {
      setLoading(false);
      return;
    }
    void loadOverview();
  }, [user, authLoading, loadOverview]);

  async function handleModerateArtwork(
    artworkId: string,
    status: 'approved' | 'rejected',
    reason: string
  ) {
    try {
      await apiRequest(`/api/admin/artworks/${artworkId}/moderate`, {
        method: 'POST',
        body: JSON.stringify({ status, reason }),
      });
      showToast('success', `Artwork ${status}`);
      await loadOverview();
    } catch (err) {
      showToast('error', 'Moderation failed', err instanceof Error ? err.message : 'Try again.');
    }
  }

  async function handleToggleUserStatus(userId: string, nextStatus: 'active' | 'suspended') {
    try {
      await apiRequest(`/api/admin/users/${userId}/status`, {
        method: 'POST',
        body: JSON.stringify({ status: nextStatus }),
      });
      showToast('info', `Parent account ${nextStatus}`);
      await loadOverview();
    } catch (err) {
      showToast('error', 'Update failed', err instanceof Error ? err.message : 'Try again.');
    }
  }

  async function handleResolveReport(
    reportId: string,
    action: 'resolve_remove' | 'resolve_keep' | 'dismiss',
    note: string
  ) {
    try {
      await apiRequest(`/api/admin/reports/${reportId}/resolve`, {
        method: 'POST',
        body: JSON.stringify({ action, note }),
      });
      showToast('success', 'Report updated');
      await loadOverview();
    } catch (err) {
      showToast('error', 'Action failed', err instanceof Error ? err.message : 'Try again.');
    }
  }

  async function handleRemoveDiscussion(discussionId: string) {
    try {
      await apiRequest(`/api/discussions/${discussionId}`, { method: 'DELETE' });
      showToast('info', 'Discussion removed');
      await loadOverview();
    } catch (err) {
      showToast('error', 'Could not remove discussion', err instanceof Error ? err.message : 'Try again.');
    }
  }

  async function handleRemoveDiscussionComment(discussionId: string, commentId: string) {
    try {
      await apiRequest(`/api/discussions/${discussionId}/comments/${commentId}`, { method: 'DELETE' });
      showToast('info', 'Comment removed');
      await loadOverview();
    } catch (err) {
      showToast('error', 'Could not remove comment', err instanceof Error ? err.message : 'Try again.');
    }
  }

  if (authLoading || loading) return <LoadingSpinner label="Loading moderation portal..." />;

  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-[#F4F0FA] text-[#5B3FD9] flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h1 className="font-display text-2xl font-bold text-[#1C1926]">
          Administrator Authorization Required
        </h1>
        <p className="text-sm text-[#59536A] leading-relaxed">
          Only verified ArtNest moderators can access artwork approvals, parent account controls, and safety reports.
        </p>
        <Link
          to="/auth?tab=admin"
          className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-[#1C1926] hover:bg-[#2F2A3F] rounded-xl"
        >
          Go to Admin Sign In
        </Link>
      </div>
    );
  }

  if (!data) return null;

  const maxCategoryCount = Math.max(1, ...data.analytics.categoryBreakdown.map((c) => c.count));
  const maxMonthUploads = Math.max(1, ...data.analytics.uploadsByMonth.map((m) => m.count));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        <AdminSidebar
          activeTab={tab}
          onSelectTab={setTab}
          pendingCount={data.stats.pendingArtworks}
          openReportsCount={data.stats.openReports}
        />

        <div className="flex-1 min-w-0 space-y-6">
          <div>
            <p className="text-xs font-semibold text-[#5B3FD9]">Server-Authorized Moderation Portal</p>
            <h1 className="font-display text-3xl font-bold text-[#1C1926] mt-0.5">
              ArtNest Safety & Curation Console
            </h1>
          </div>

          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <StatisticsCard
                  label="Registered Parents"
                  value={data.stats.totalParents}
                  icon={<Users className="w-5 h-5" />}
                  tint="lavender"
                />
                <StatisticsCard
                  label="Child Profiles"
                  value={data.stats.totalChildren}
                  icon={<UserCheck className="w-5 h-5" />}
                  tint="mint"
                />
                <StatisticsCard
                  label="Total Artworks"
                  value={data.stats.totalArtworks}
                  icon={<Image className="w-5 h-5" />}
                  tint="peach"
                />
                <StatisticsCard
                  label="Pending Approvals"
                  value={data.stats.pendingArtworks}
                  icon={<Clock className="w-5 h-5" />}
                  tint="cream"
                />
                <StatisticsCard
                  label="Approved Artworks"
                  value={data.stats.approvedArtworks}
                  icon={<CheckCircle2 className="w-5 h-5" />}
                  tint="mint"
                />
                <StatisticsCard
                  label="Rejected Artworks"
                  value={data.stats.rejectedArtworks}
                  icon={<XCircle className="w-5 h-5" />}
                  tint="peach"
                />
                <StatisticsCard
                  label="Open Safety Reports"
                  value={data.stats.openReports}
                  icon={<Flag className="w-5 h-5" />}
                  tint="cream"
                />
                <StatisticsCard
                  label="Community Engagement"
                  value={data.stats.totalEngagement}
                  subtitle="Likes & comments"
                  icon={<Heart className="w-5 h-5" />}
                  tint="lavender"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white border border-[#E6E2EE] rounded-2xl p-6 flex items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#1C1926]">
                      Pending Artwork Queue
                    </h2>
                    <p className="text-xs text-[#59536A] mt-1 tabular-nums">
                      {data.stats.pendingArtworks} artwork submissions awaiting review
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab('moderation')}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#5B3FD9] hover:bg-[#4930B8] rounded-xl whitespace-nowrap"
                  >
                    Review Queue
                  </button>
                </div>

                <div className="bg-white border border-[#E6E2EE] rounded-2xl p-6 flex items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#1C1926]">
                      Safety Reports
                    </h2>
                    <p className="text-xs text-[#59536A] mt-1 tabular-nums">
                      {data.stats.openReports} open reports needing moderation
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab('reports')}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#D96B43] hover:bg-[#BF5933] rounded-xl whitespace-nowrap"
                  >
                    Inspect Reports
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'moderation' && (
            <ModerationTable artworks={data.artworks} onModerate={handleModerateArtwork} />
          )}

          {tab === 'users' && (
            <div className="bg-white border border-[#E6E2EE] rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E6E2EE]">
                <h2 className="font-display text-lg font-semibold text-[#1C1926]">
                  Parent Accounts ({data.parents.length})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#E6E2EE] text-xs font-semibold text-[#59536A] bg-[#FAF9F7]">
                      <th className="py-3 px-4">Parent</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4 text-right">Children</th>
                      <th className="py-3 px-4 text-right">Artworks</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6E2EE] text-sm">
                    {data.parents.map((parent) => (
                      <tr key={parent.id} className="hover:bg-[#FAF9F7]">
                        <td className="py-3.5 px-4 font-medium text-[#1C1926]">{parent.fullName}</td>
                        <td className="py-3.5 px-4 text-[#59536A]">{parent.email}</td>
                        <td className="py-3.5 px-4 text-right tabular-nums">{parent.childrenCount}</td>
                        <td className="py-3.5 px-4 text-right tabular-nums">{parent.artworksCount}</td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`text-xs font-semibold ${
                              parent.status === 'active' ? 'text-[#15803D]' : 'text-[#B91C1C]'
                            }`}
                          >
                            {parent.status === 'active' ? 'Active' : 'Suspended'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          {parent.status === 'active' ? (
                            <button
                              type="button"
                              onClick={() => void handleToggleUserStatus(parent.id, 'suspended')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#B91C1C] bg-[#FEF2F2] hover:bg-[#FEE2E2] rounded-lg"
                            >
                              <UserX className="w-3.5 h-3.5" />
                              <span>Suspend</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => void handleToggleUserStatus(parent.id, 'active')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#226B4F] bg-[#EFF8F4] hover:bg-[#DEF2E8] rounded-lg"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>Reactivate</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'reports' && (
            <div className="bg-white border border-[#E6E2EE] rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E6E2EE]">
                <h2 className="font-display text-lg font-semibold text-[#1C1926]">
                  Reported Content ({data.reports.length})
                </h2>
              </div>
              {data.reports.length === 0 ? (
                <p className="p-8 text-sm text-center text-[#59536A]">No safety reports filed.</p>
              ) : (
                <div className="divide-y divide-[#E6E2EE]">
                  {data.reports.map((rep) => (
                    <div key={rep.id} className="p-5 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#1C1926]">{rep.contentPreview}</p>
                          <p className="text-xs text-[#59536A] mt-0.5">
                            Reported by {rep.reporterName} · Reason: {rep.reason} · Status:{' '}
                            <strong className="capitalize text-[#1C1926]">{rep.status}</strong>
                          </p>
                        </div>
                        <span className="text-xs text-[#59536A]">
                          {new Date(rep.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      {rep.description && (
                        <p className="text-xs text-[#433E52] bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl p-3">
                          {rep.description}
                        </p>
                      )}

                      {rep.status === 'open' ? (
                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() =>
                              void handleResolveReport(
                                rep.id,
                                'resolve_remove',
                                'Removed content after safety review.'
                              )
                            }
                            className="px-3.5 py-2 text-xs font-semibold text-white bg-[#B91C1C] hover:bg-[#991B1B] rounded-xl"
                          >
                            Remove Content & Resolve
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void handleResolveReport(
                                rep.id,
                                'resolve_keep',
                                'Reviewed and confirmed safe for families.'
                              )
                            }
                            className="px-3.5 py-2 text-xs font-semibold text-white bg-[#226B4F] hover:bg-[#19533D] rounded-xl"
                          >
                            Keep Content & Resolve
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              void handleResolveReport(rep.id, 'dismiss', 'No policy violation found.')
                            }
                            className="px-3.5 py-2 text-xs font-semibold text-[#1C1926] bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl"
                          >
                            Dismiss Report
                          </button>
                        </div>
                      ) : (
                        <p className="text-xs text-[#226B4F] font-medium">
                          Resolution: {rep.resolutionNote}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === 'discussions' && (
            <div className="bg-white border border-[#E6E2EE] rounded-2xl overflow-hidden">
              <div className="px-6 py-4 border-b border-[#E6E2EE]">
                <h2 className="font-display text-lg font-semibold text-[#1C1926]">
                  Active Forum Discussions ({data.discussions.length})
                </h2>
              </div>
              <div className="divide-y divide-[#E6E2EE]">
                {data.discussions.map((disc) => (
                  <div key={disc.id} className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-display text-base font-semibold text-[#1C1926]">
                          {disc.title}
                        </h3>
                        <p className="text-xs text-[#59536A] mt-0.5">
                          {disc.category} · {disc.authorName} · {disc.comments.length} replies
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleRemoveDiscussion(disc.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#B91C1C] bg-[#FEF2F2] rounded-lg hover:bg-[#FEE2E2]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove Post</span>
                      </button>
                    </div>
                    <p className="text-xs text-[#433E52] line-clamp-2">{disc.content}</p>
                    {disc.comments.length > 0 && (
                      <div className="space-y-2 pt-2">
                        {disc.comments.map((c) => (
                          <div
                            key={c.id}
                            className="flex items-center justify-between gap-3 bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl px-3 py-2 text-xs"
                          >
                            <span className="text-[#433E52] truncate">
                              <strong className="text-[#1C1926]">{c.authorName}:</strong> {c.comment}
                            </span>
                            <button
                              type="button"
                              onClick={() => void handleRemoveDiscussionComment(disc.id, c.id)}
                              className="text-[#B91C1C] hover:underline shrink-0"
                            >
                              Remove
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'analytics' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white border border-[#E6E2EE] rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-lg font-semibold text-[#1C1926]">
                  Artwork Uploads Over Time
                </h2>
                <div className="space-y-3">
                  {data.analytics.uploadsByMonth.map((m) => (
                    <div key={m.label} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-[#1C1926]">{m.label} 2026</span>
                        <span className="font-mono tabular-nums text-[#59536A]">{m.count} uploads</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#F4F0FA] overflow-hidden">
                        <div
                          className="h-full bg-[#5B3FD9] rounded-full"
                          style={{ width: `${Math.round((m.count / maxMonthUploads) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-[#E6E2EE] rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-lg font-semibold text-[#1C1926]">
                  Popular Artwork Categories
                </h2>
                <div className="space-y-3">
                  {data.analytics.categoryBreakdown.map((item) => (
                    <div key={item.category} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-[#1C1926]">{item.category}</span>
                        <span className="font-mono tabular-nums text-[#59536A]">{item.count}</span>
                      </div>
                      <div className="h-2.5 rounded-full bg-[#EFF8F4] overflow-hidden">
                        <div
                          className="h-full bg-[#226B4F] rounded-full"
                          style={{ width: `${Math.round((item.count / maxCategoryCount) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-2 bg-white border border-[#E6E2EE] rounded-2xl p-6 space-y-4">
                <h2 className="font-display text-lg font-semibold text-[#1C1926]">
                  Parent Registration Trends
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {data.analytics.registrationsByMonth.map((m) => (
                    <div key={m.label} className="bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl p-4">
                      <p className="text-xs text-[#59536A]">{m.label} 2026</p>
                      <p className="font-display text-2xl font-bold text-[#1C1926] mt-1 tabular-nums">
                        {m.count}
                      </p>
                      <p className="text-xs text-[#59536A] mt-0.5">New parent accounts</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
