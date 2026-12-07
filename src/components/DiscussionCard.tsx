import { useState } from 'react';
import { Flag, Heart, MessageCircle, Trash2 } from 'lucide-react';
import type { DiscussionPost } from '../types/artnest';
import { useAuth } from '../context/AuthContext';
import { CommentSection } from './CommentSection';

interface DiscussionCardProps {
  discussion: DiscussionPost;
  onToggleLike: (id: string) => Promise<void>;
  onAddComment: (discussionId: string, text: string) => Promise<void>;
  onDeleteComment: (discussionId: string, commentId: string) => Promise<void>;
  onDeleteDiscussion: (discussionId: string) => Promise<void>;
  onReport: (type: 'discussion' | 'discussion_comment', id: string, title: string) => void;
}

export function DiscussionCard({
  discussion,
  onToggleLike,
  onAddComment,
  onDeleteComment,
  onDeleteDiscussion,
  onReport,
}: DiscussionCardProps) {
  const { user } = useAuth();
  const [expanded, setExpanded] = useState(false);

  const canDeletePost = user && (user.id === discussion.parentId || user.role === 'admin');

  return (
    <article className="bg-white border border-[#E6E2EE] rounded-2xl p-6 space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs text-[#59536A] flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-[#5B3FD9]">{discussion.category}</span>
            <span aria-hidden="true">·</span>
            <span>Posted by {discussion.authorName}</span>
            <span aria-hidden="true">·</span>
            <span>{new Date(discussion.createdAt).toLocaleDateString()}</span>
          </p>
          <h3 className="font-display text-xl font-semibold text-[#1C1926] mt-1.5 text-balance">
            {discussion.title}
          </h3>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {user && user.id !== discussion.parentId && (
            <button
              type="button"
              onClick={() => onReport('discussion', discussion.id, discussion.title)}
              aria-label="Report discussion"
              title="Report discussion"
              className="p-2 text-[#59536A] hover:text-[#D96B43] rounded-lg"
            >
              <Flag className="w-4 h-4" />
            </button>
          )}
          {canDeletePost && (
            <button
              type="button"
              onClick={() => onDeleteDiscussion(discussion.id)}
              aria-label="Delete discussion"
              title="Delete discussion"
              className="p-2 text-[#59536A] hover:text-[#B91C1C] rounded-lg"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <p className="text-sm text-[#433E52] leading-relaxed whitespace-pre-line">{discussion.content}</p>

      <div className="pt-3 border-t border-[#E6E2EE] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onToggleLike(discussion.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl text-xs font-semibold transition-colors tabular-nums ${
              discussion.likedByMe
                ? 'bg-[#FDF3EE] text-[#D96B43]'
                : 'bg-[#FAF9F7] text-[#59536A] hover:text-[#1C1926] hover:bg-[#F4F0FA]'
            }`}
          >
            <Heart className={`w-4 h-4 ${discussion.likedByMe ? 'fill-[#D96B43]' : ''}`} />
            <span>{discussion.likesCount} Helpful</span>
          </button>

          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl text-xs font-semibold bg-[#FAF9F7] text-[#59536A] hover:text-[#1C1926] hover:bg-[#F4F0FA] transition-colors tabular-nums"
          >
            <MessageCircle className="w-4 h-4" />
            <span>
              {discussion.commentsCount} {discussion.commentsCount === 1 ? 'Reply' : 'Replies'}
            </span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="text-xs font-semibold text-[#5B3FD9] hover:underline"
        >
          {expanded ? 'Hide Replies' : 'Join Discussion'}
        </button>
      </div>

      {expanded && (
        <div className="pt-4 border-t border-[#E6E2EE]">
          <CommentSection
            comments={discussion.comments}
            placeholder="Share a supportive tip or experience with fellow parents..."
            onSubmitComment={(text) => onAddComment(discussion.id, text)}
            onDeleteComment={(commentId) => onDeleteComment(discussion.id, commentId)}
            onReportComment={(c) => onReport('discussion_comment', c.id, `Reply by ${c.authorName}`)}
          />
        </div>
      )}
    </article>
  );
}
