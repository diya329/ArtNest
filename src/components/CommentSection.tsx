import { useState } from 'react';
import { Send, Trash2, Flag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export interface CommentViewItem {
  id: string;
  parentId: string;
  authorName: string;
  comment: string;
  createdAt: string;
}

interface CommentSectionProps {
  comments: CommentViewItem[];
  placeholder?: string;
  onSubmitComment: (text: string) => Promise<void>;
  onDeleteComment?: (commentId: string) => Promise<void>;
  onReportComment?: (comment: CommentViewItem) => void;
}

export function CommentSection({
  comments,
  placeholder = 'Share an encouraging note about the colors, details, or imagination...',
  onSubmitComment,
  onDeleteComment,
  onReportComment,
}: CommentSectionProps) {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    setSubmitting(true);
    try {
      await onSubmitComment(trimmed);
      setText('');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-4">
      <h4 className="font-display text-base font-semibold text-[#1C1926] tabular-nums">
        Community Feedback ({comments.length})
      </h4>

      {comments.length === 0 ? (
        <p className="text-sm text-[#59536A] bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl p-4">
          No comments yet. Be the first parent to leave warm encouragement.
        </p>
      ) : (
        <ul className="space-y-3">
          {comments.map((c) => {
            const canDelete = user && (user.id === c.parentId || user.role === 'admin');
            return (
              <li
                key={c.id}
                className="bg-[#FAF9F7] border border-[#E6E2EE] rounded-xl p-3.5 flex items-start justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs text-[#59536A]">
                    <span className="font-semibold text-[#1C1926]">{c.authorName}</span>
                    <span aria-hidden="true">·</span>
                    <span>{new Date(c.createdAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-[#1C1926] mt-1 leading-relaxed break-words">{c.comment}</p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {user && onReportComment && user.id !== c.parentId && (
                    <button
                      type="button"
                      onClick={() => onReportComment(c)}
                      title="Report comment"
                      aria-label="Report comment"
                      className="p-1.5 text-[#59536A] hover:text-[#D96B43] rounded-lg"
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {canDelete && onDeleteComment && (
                    <button
                      type="button"
                      onClick={() => onDeleteComment(c.id)}
                      title="Delete comment"
                      aria-label="Delete comment"
                      className="p-1.5 text-[#59536A] hover:text-[#B91C1C] rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {user ? (
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5 pt-2">
          <input
            type="text"
            value={text}
            maxLength={500}
            onChange={(e) => setText(e.target.value)}
            placeholder={placeholder}
            aria-label="Write a comment"
            className="flex-1 px-3.5 py-2.5 min-h-[44px] text-sm bg-white border border-[#E6E2EE] rounded-xl text-[#1C1926] focus:outline-none focus:border-[#5B3FD9]"
          />
          <button
            type="submit"
            disabled={submitting || !text.trim()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-[#5B3FD9] hover:bg-[#4930B8] rounded-xl disabled:opacity-50 whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            <span>{submitting ? 'Posting...' : 'Post Comment'}</span>
          </button>
        </form>
      ) : (
        <p className="text-xs text-[#59536A] pt-1">
          <Link to="/auth" className="font-semibold text-[#5B3FD9] hover:underline">
            Sign in as a parent
          </Link>{' '}
          to leave encouraging comments or appreciate this artwork.
        </p>
      )}
    </div>
  );
}
