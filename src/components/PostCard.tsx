import React, { useState } from 'react';
import {
  Bookmark,
  Edit3,
  Flag,
  MessageSquare,
  MoreHorizontal,
  Share2,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import { CommentItem, Language, PostItem, PostVisibility, ReactionType, UserProfile } from '../types/social';
import { Translations } from '../i18n/translations';
import { Avatar } from './Avatar';
import { formatRelativeTime } from '../utils/validation';

const REACTION_META: { type: ReactionType; glyph: string }[] = [
  { type: 'like', glyph: '👍' },
  { type: 'love', glyph: '❤️' },
  { type: 'haha', glyph: '😂' },
  { type: 'wow', glyph: '😮' },
  { type: 'sad', glyph: '😢' },
  { type: 'angry', glyph: '😡' },
];

interface PostCardProps {
  t: Translations;
  lang: Language;
  post: PostItem;
  currentUser: UserProfile;
  comments: CommentItem[];
  onReact: (post: PostItem, type: ReactionType) => Promise<void>;
  onAddComment: (post: PostItem, content: string, parentCommentId?: string) => Promise<void>;
  onShare: (post: PostItem) => Promise<void>;
  onToggleSave: (post: PostItem) => Promise<void>;
  onEdit: (postId: string, content: string, visibility: PostVisibility) => Promise<void>;
  onDelete: (postId: string) => Promise<void>;
  onReport: (post: PostItem) => void;
  onOpenAuthorProfile: (uid: string) => void;
}

export const PostCard: React.FC<PostCardProps> = ({
  t,
  lang,
  post,
  currentUser,
  comments,
  onReact,
  onAddComment,
  onShare,
  onToggleSave,
  onEdit,
  onDelete,
  onReport,
  onOpenAuthorProfile,
}) => {
  const [showPicker, setShowPicker] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [replyTo, setReplyTo] = useState<CommentItem | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [editVisibility, setEditVisibility] = useState<PostVisibility>(post.visibility);

  const isOwner = post.authorId === currentUser.uid;
  const activeReactionMeta = REACTION_META.find((r) => r.type === post.myReaction);

  const topComments = comments.filter((c) => !c.parentCommentId);
  const repliesByParent = comments.reduce<Record<string, CommentItem[]>>((acc, item) => {
    if (item.parentCommentId) {
      acc[item.parentCommentId] = acc[item.parentCommentId] || [];
      acc[item.parentCommentId].push(item);
    }
    return acc;
  }, {});

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editContent.trim()) return;
    await onEdit(post.id, editContent, editVisibility);
    setEditing(false);
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    await onAddComment(post, commentText, replyTo?.id);
    setCommentText('');
    setReplyTo(null);
  };

  return (
    <article className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] p-5 space-y-4 shadow-sm">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <button
          type="button"
          onClick={() => onOpenAuthorProfile(post.authorId)}
          className="flex items-center gap-3 text-left min-w-0 group"
        >
          <Avatar src={post.authorPhotoURL} name={post.authorName} size="md" />
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate group-hover:text-violet-500 transition-colors">
              {post.authorName}
            </p>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span className="truncate">@{post.authorUsername}</span>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap">{formatRelativeTime(post.createdAt, lang)}</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{post.visibility}</span>
            </div>
          </div>
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={`Post actions for ${post.authorName}`}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 text-slate-500"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-1 w-44 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#131826] shadow-xl py-1.5 z-20">
              {isOwner && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(true);
                      setEditContent(post.content);
                      setMenuOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs font-medium hover:bg-slate-100 dark:hover:bg-white/5 flex items-center gap-2"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{t.feed.editPost}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      void onDelete(post.id);
                    }}
                    className="w-full px-3.5 py-2 text-left text-xs font-medium text-rose-500 hover:bg-rose-500/10 flex items-center gap-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.feed.deletePost}</span>
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onReport(post);
                }}
                className="w-full px-3.5 py-2 text-left text-xs font-medium hover:bg-slate-100 dark:hover:bg-white/5 flex items-center gap-2"
              >
                <Flag className="w-3.5 h-3.5 text-amber-500" />
                <span>{t.feed.reportPost}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Body or Edit form */}
      {editing ? (
        <form onSubmit={handleSaveEdit} className="space-y-3">
          <textarea
            rows={3}
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-3.5 py-2.5 text-sm"
          />
          <div className="flex items-center justify-between gap-2">
            <select
              value={editVisibility}
              onChange={(e) => setEditVisibility(e.target.value as PostVisibility)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs"
            >
              <option value="public">{t.feed.visibilityPublic}</option>
              <option value="friends">{t.feed.visibilityFriends}</option>
              <option value="private">{t.feed.visibilityPrivate}</option>
            </select>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-medium"
              >
                {t.feed.cancel}
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-lg bg-violet-600 text-white text-xs font-semibold"
              >
                {t.feed.saveChanges}
              </button>
            </div>
          </div>
        </form>
      ) : (
        <>
          {post.content && (
            <p className="text-[15px] leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap break-words">
              {post.content}
            </p>
          )}

          {post.mediaUrls.length > 0 && (
            <div
              className={`grid gap-2 ${
                post.mediaUrls.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
              }`}
            >
              {post.mediaUrls.map((url, idx) => (
                <img
                  key={idx}
                  src={url}
                  alt={`Post media ${idx + 1} by ${post.authorName}`}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  className="w-full max-h-[420px] object-cover rounded-2xl border border-slate-200 dark:border-white/10"
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Stats Summary */}
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-1 font-mono-tabular">
        <span>
          {post.reactionCount} {t.reactions[post.myReaction || 'like']}
        </span>
        <div className="flex items-center gap-3">
          <span>
            {post.commentCount} {t.feed.commentsTitle}
          </span>
          <span>
            {post.shareCount} {t.feed.sharePost}
          </span>
        </div>
      </div>

      {/* Action Bar */}
      <div className="relative pt-2 border-t border-slate-100 dark:border-white/10 flex items-center justify-between gap-1">
        <div className="relative">
          <button
            type="button"
            onClick={() => void onReact(post, post.myReaction || 'like')}
            onMouseEnter={() => setShowPicker(true)}
            className={`min-h-[40px] px-3 rounded-xl flex items-center gap-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              post.myReaction
                ? 'text-violet-600 dark:text-violet-400 bg-violet-500/10'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
          >
            {activeReactionMeta ? (
              <span aria-hidden="true">{activeReactionMeta.glyph}</span>
            ) : (
              <ThumbsUp className="w-4 h-4" />
            )}
            <span>{activeReactionMeta ? t.reactions[activeReactionMeta.type] : t.reactions.like}</span>
          </button>

          {showPicker && (
            <div
              onMouseLeave={() => setShowPicker(false)}
              className="absolute bottom-full left-0 mb-2 flex items-center gap-1 p-1.5 rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#131826] shadow-2xl z-20"
            >
              {REACTION_META.map((item) => (
                <button
                  key={item.type}
                  type="button"
                  aria-label={t.reactions[item.type]}
                  onClick={() => {
                    setShowPicker(false);
                    void onReact(post, item.type);
                  }}
                  className="w-9 h-9 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 flex items-center justify-center text-lg transition-transform hover:scale-110"
                >
                  {item.glyph}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowComments((v) => !v)}
          className="min-h-[40px] px-3 rounded-xl flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 whitespace-nowrap"
        >
          <MessageSquare className="w-4 h-4" />
          <span>{t.feed.commentsTitle}</span>
        </button>

        <button
          type="button"
          onClick={() => void onShare(post)}
          className="min-h-[40px] px-3 rounded-xl flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 whitespace-nowrap"
        >
          <Share2 className="w-4 h-4" />
          <span>{t.feed.sharePost}</span>
        </button>

        <button
          type="button"
          onClick={() => void onToggleSave(post)}
          aria-label={post.saved ? t.feed.savedPost : t.feed.savePost}
          className={`min-h-[40px] px-3 rounded-xl flex items-center gap-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
            post.saved
              ? 'text-blue-600 dark:text-blue-400 bg-blue-500/10'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          <span className="hidden sm:inline">{post.saved ? t.feed.savedPost : t.feed.savePost}</span>
        </button>
      </div>

      {/* Threaded Comments Section */}
      {showComments && (
        <div className="pt-3 border-t border-slate-100 dark:border-white/10 space-y-3">
          {topComments.map((comment) => (
            <div key={comment.id} className="space-y-2">
              <div className="flex items-start gap-2.5">
                <Avatar src={comment.authorPhotoURL} name={comment.authorName} size="xs" />
                <div className="flex-1 rounded-2xl bg-slate-50 dark:bg-white/5 px-3.5 py-2.5">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold">{comment.authorName}</span>
                    <span className="text-slate-400">{formatRelativeTime(comment.createdAt, lang)}</span>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-200 mt-1">{comment.content}</p>
                  <button
                    type="button"
                    onClick={() => setReplyTo(comment)}
                    className="text-xs font-medium text-violet-500 hover:underline mt-1"
                  >
                    {t.feed.reply}
                  </button>
                </div>
              </div>

              {(repliesByParent[comment.id] || []).map((reply) => (
                <div key={reply.id} className="ml-8 flex items-start gap-2.5">
                  <Avatar src={reply.authorPhotoURL} name={reply.authorName} size="xs" />
                  <div className="flex-1 rounded-2xl bg-slate-50 dark:bg-white/5 px-3.5 py-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold">{reply.authorName}</span>
                      <span className="text-slate-400">{formatRelativeTime(reply.createdAt, lang)}</span>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-200 mt-0.5">{reply.content}</p>
                  </div>
                </div>
              ))}
            </div>
          ))}

          {replyTo && (
            <div className="flex items-center justify-between text-xs text-violet-500 px-2">
              <span>
                {t.feed.replyingTo} {replyTo.authorName}
              </span>
              <button type="button" onClick={() => setReplyTo(null)} className="hover:underline">
                {t.feed.cancel}
              </button>
            </div>
          )}

          <form onSubmit={handleSubmitComment} className="flex items-center gap-2">
            <label htmlFor={`comment-input-${post.id}`} className="sr-only">
              {t.feed.writeComment}
            </label>
            <input
              id={`comment-input-${post.id}`}
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={t.feed.writeComment}
              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm"
            />
            <button
              type="submit"
              disabled={!commentText.trim()}
              className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-semibold disabled:opacity-50"
            >
              {t.feed.send}
            </button>
          </form>
        </div>
      )}
    </article>
  );
};
