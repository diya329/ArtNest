import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, ShieldCheck, X } from 'lucide-react';
import { apiRequest } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { DiscussionCategory, DiscussionComment, DiscussionPost } from '../types/artnest';
import { DiscussionCard } from '../components/DiscussionCard';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { ReportModal } from '../components/ReportModal';

const DISCUSSION_CATEGORIES: ('All' | DiscussionCategory)[] = [
  'All',
  'Parenting Tips',
  'Creative Learning',
  'Art Activities',
  'DIY Crafts',
  'School Activities',
  'Parenting Experiences',
];

const POST_CATEGORIES: DiscussionCategory[] = [
  'Parenting Tips',
  'Creative Learning',
  'Art Activities',
  'DIY Crafts',
  'School Activities',
  'Parenting Experiences',
];

export function ForumPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [discussions, setDiscussions] = useState<DiscussionPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<'All' | DiscussionCategory>('All');
  const [sort, setSort] = useState<'latest' | 'popular'>('latest');
  const [search, setSearch] = useState('');

  const [showComposer, setShowComposer] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<DiscussionCategory>('Art Activities');
  const [newContent, setNewContent] = useState('');
  const [posting, setPosting] = useState(false);

  const [reportTarget, setReportTarget] = useState<{
    type: 'discussion' | 'discussion_comment';
    id: string;
    title: string;
  } | null>(null);

  const loadDiscussions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ category, sort, search });
      const res = await apiRequest<{ discussions: DiscussionPost[] }>(`/api/discussions?${params.toString()}`);
      setDiscussions(res.discussions);
    } catch {
      setDiscussions([]);
    } finally {
      setLoading(false);
    }
  }, [category, sort, search]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDiscussions();
    }, 150);
    return () => window.clearTimeout(timer);
  }, [loadDiscussions]);

  async function handleCreatePost(e: React.FormEvent) {
    e.preventDefault();
    setPosting(true);
    try {
      const res = await apiRequest<{ discussion: DiscussionPost }>('/api/discussions', {
        method: 'POST',
        body: JSON.stringify({
          title: newTitle.trim(),
          category: newCategory,
          content: newContent.trim(),
        }),
      });
      setDiscussions((prev) => [res.discussion, ...prev]);
      setNewTitle('');
      setNewContent('');
      setShowComposer(false);
      showToast('success', 'Discussion published');
    } catch (err) {
      showToast('error', 'Could not publish post', err instanceof Error ? err.message : 'Check your input.');
    } finally {
      setPosting(false);
    }
  }

  async function handleToggleLike(id: string) {
    if (!user) {
      showToast('info', 'Parent sign-in required', 'Sign in to mark helpful discussions.');
      return;
    }
    try {
      const res = await apiRequest<{ liked: boolean; likesCount: number }>(`/api/discussions/${id}/like`, {
        method: 'POST',
      });
      setDiscussions((prev) =>
        prev.map((d) => (d.id === id ? { ...d, likedByMe: res.liked, likesCount: res.likesCount } : d))
      );
    } catch (err) {
      showToast('error', 'Action failed', err instanceof Error ? err.message : 'Please try again.');
    }
  }

  async function handleAddComment(discussionId: string, comment: string) {
    const res = await apiRequest<{ comment: DiscussionComment }>(`/api/discussions/${discussionId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ comment }),
    });
    setDiscussions((prev) =>
      prev.map((d) =>
        d.id === discussionId
          ? { ...d, commentsCount: d.commentsCount + 1, comments: [...d.comments, res.comment] }
          : d
      )
    );
    showToast('success', 'Reply added');
  }

  async function handleDeleteComment(discussionId: string, commentId: string) {
    await apiRequest(`/api/discussions/${discussionId}/comments/${commentId}`, { method: 'DELETE' });
    setDiscussions((prev) =>
      prev.map((d) =>
        d.id === discussionId
          ? {
              ...d,
              commentsCount: Math.max(0, d.commentsCount - 1),
              comments: d.comments.filter((c) => c.id !== commentId),
            }
          : d
      )
    );
    showToast('info', 'Reply removed');
  }

  async function handleDeleteDiscussion(discussionId: string) {
    await apiRequest(`/api/discussions/${discussionId}`, { method: 'DELETE' });
    setDiscussions((prev) => prev.filter((d) => d.id !== discussionId));
    showToast('info', 'Discussion removed');
  }

  const popularThreads = [...discussions]
    .sort((a, b) => b.likesCount + b.commentsCount - (a.likesCount + a.commentsCount))
    .slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#5B3FD9]">Parent-to-Parent Community</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1C1926] mt-1">
            Parent Community Forum
          </h1>
          <p className="text-sm text-[#59536A] mt-1.5">
            Share craft tutorials, creative learning reflections, and supportive parenting tips.
          </p>
        </div>

        {user ? (
          <button
            type="button"
            onClick={() => setShowComposer((prev) => !prev)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-[#5B3FD9] hover:bg-[#4930B8] rounded-xl whitespace-nowrap"
          >
            {showComposer ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{showComposer ? 'Close Composer' : 'Start Discussion'}</span>
          </button>
        ) : (
          <Link
            to="/auth"
            className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-[#5B3FD9] hover:bg-[#4930B8] rounded-xl whitespace-nowrap"
          >
            Sign In to Post
          </Link>
        )}
      </div>

      {showComposer && user && (
        <form
          onSubmit={handleCreatePost}
          className="bg-white border border-[#E6E2EE] rounded-2xl p-6 space-y-4"
        >
          <h2 className="font-display text-xl font-semibold text-[#1C1926]">New Parent Discussion</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="disc-title" className="block text-sm font-medium text-[#1C1926] mb-1.5">
                Topic Title
              </label>
              <input
                id="disc-title"
                type="text"
                required
                minLength={4}
                maxLength={140}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Best washable tempera paints for toddlers?"
                className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl focus:outline-none focus:border-[#5B3FD9]"
              />
            </div>

            <div>
              <label htmlFor="disc-category" className="block text-sm font-medium text-[#1C1926] mb-1.5">
                Category
              </label>
              <select
                id="disc-category"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as DiscussionCategory)}
                className="w-full px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl focus:outline-none focus:border-[#5B3FD9]"
              >
                {POST_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="disc-content" className="block text-sm font-medium text-[#1C1926] mb-1.5">
              Details & Questions
            </label>
            <textarea
              id="disc-content"
              required
              rows={4}
              minLength={10}
              maxLength={2500}
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="Share what worked at home or ask fellow parents for ideas..."
              className="w-full px-3.5 py-2.5 text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl focus:outline-none focus:border-[#5B3FD9]"
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowComposer(false)}
              className="px-4 py-2.5 text-sm font-medium text-[#1C1926] bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={posting}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#5B3FD9] hover:bg-[#4930B8] rounded-xl disabled:opacity-60"
            >
              {posting ? 'Publishing...' : 'Publish Discussion'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Feed */}
        <div className="lg:col-span-8 space-y-5">
          <div className="bg-white border border-[#E6E2EE] rounded-2xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#59536A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search parent discussions..."
                  aria-label="Search discussions"
                  className="w-full pl-10 pr-4 py-2.5 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl focus:outline-none focus:border-[#5B3FD9]"
                />
              </div>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as 'latest' | 'popular')}
                aria-label="Sort discussions"
                className="px-3.5 py-2.5 min-h-[44px] text-sm bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl"
              >
                <option value="latest">Latest Topics</option>
                <option value="popular">Most Popular</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {DISCUSSION_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors ${
                    category === cat
                      ? 'bg-[#5B3FD9] text-white'
                      : 'bg-[#FAF9F7] text-[#59536A] hover:text-[#1C1926] hover:bg-[#F4F0FA]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading community threads..." />
          ) : discussions.length === 0 ? (
            <EmptyState
              title="No matching discussions"
              description="Try another topic filter or start a new conversation with fellow parents."
            />
          ) : (
            <div className="space-y-4">
              {discussions.map((disc) => (
                <DiscussionCard
                  key={disc.id}
                  discussion={disc}
                  onToggleLike={handleToggleLike}
                  onAddComment={handleAddComment}
                  onDeleteComment={handleDeleteComment}
                  onDeleteDiscussion={handleDeleteDiscussion}
                  onReport={(type, id, title) => setReportTarget({ type, id, title })}
                />
              ))}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-[#E6E2EE] rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[#1C1926]">Popular Discussions</h2>
            <ul className="space-y-3 divide-y divide-[#E6E2EE]">
              {popularThreads.map((item) => (
                <li key={item.id} className="pt-3 first:pt-0">
                  <button
                    type="button"
                    onClick={() => setSearch(item.title.slice(0, 22))}
                    className="text-left group"
                  >
                    <p className="text-sm font-semibold text-[#1C1926] group-hover:text-[#5B3FD9] line-clamp-2">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#59536A] mt-1 tabular-nums">
                      {item.category} · {item.likesCount} helpful · {item.commentsCount} replies
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#EFF8F4] border border-[#D4ECE0] rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#226B4F]">
              <ShieldCheck className="w-4 h-4" />
              <span>Community Guidelines</span>
            </div>
            <ul className="text-xs text-[#355346] space-y-2 leading-relaxed">
              <li>Keep all feedback encouraging, respectful, and parent-led.</li>
              <li>Never share children’s real full names, schools, or exact neighborhoods.</li>
              <li>Children do not interact directly in forum conversations.</li>
              <li>Use the Flag button on any post or reply if you spot a safety concern.</li>
            </ul>
          </div>
        </aside>
      </div>

      <ReportModal
        open={Boolean(reportTarget)}
        contentType={reportTarget?.type || 'discussion'}
        contentId={reportTarget?.id || ''}
        targetTitle={reportTarget?.title || ''}
        onClose={() => setReportTarget(null)}
      />
    </div>
  );
}
