import React, { useState } from 'react';
import {
  AnnouncementItem,
  CommentItem,
  Language,
  PostItem,
  PostVisibility,
  ReactionType,
  StoryItem,
  UserProfile,
} from '../types/social';
import { Translations } from '../i18n/translations';
import { StoriesBar } from './StoriesBar';
import { PostComposer } from './PostComposer';
import { PostCard } from './PostCard';

interface FeedViewProps {
  t: Translations;
  lang: Language;
  currentUser: UserProfile;
  posts: PostItem[];
  stories: StoryItem[];
  announcements: AnnouncementItem[];
  commentsByPost: Record<string, CommentItem[]>;
  followingIds: Set<string>;
  savedPostIds: Set<string>;
  blockedIds: Set<string>;
  hasMorePosts: boolean;
  loadingPosts: boolean;
  onLoadMore: () => Promise<void>;
  onCreatePost: (params: { content: string; files: File[]; visibility: PostVisibility }) => Promise<void>;
  onEditPost: (postId: string, content: string, visibility: PostVisibility) => Promise<void>;
  onDeletePost: (postId: string) => Promise<void>;
  onReact: (post: PostItem, type: ReactionType) => Promise<void>;
  onAddComment: (post: PostItem, content: string, parentCommentId?: string) => Promise<void>;
  onSharePost: (post: PostItem) => Promise<void>;
  onToggleSave: (post: PostItem) => Promise<void>;
  onReportPost: (post: PostItem) => void;
  onPublishStory: (file: File, caption: string) => Promise<void>;
  onViewStory: (story: StoryItem) => void;
  onDeleteStory: (storyId: string) => Promise<void>;
  onOpenAuthorProfile: (uid: string) => void;
}

export const FeedView: React.FC<FeedViewProps> = ({
  t,
  lang,
  currentUser,
  posts,
  stories,
  announcements,
  commentsByPost,
  followingIds,
  savedPostIds,
  blockedIds,
  hasMorePosts,
  loadingPosts,
  onLoadMore,
  onCreatePost,
  onEditPost,
  onDeletePost,
  onReact,
  onAddComment,
  onSharePost,
  onToggleSave,
  onReportPost,
  onPublishStory,
  onViewStory,
  onDeleteStory,
  onOpenAuthorProfile,
}) => {
  const [filter, setFilter] = useState<'all' | 'following' | 'saved'>('all');

  const visiblePosts = posts
    .filter((p) => !blockedIds.has(p.authorId))
    .map((p) => ({ ...p, saved: savedPostIds.has(p.id) }))
    .filter((p) => {
      if (filter === 'following') return p.authorId === currentUser.uid || followingIds.has(p.authorId);
      if (filter === 'saved') return p.saved;
      return true;
    });

  return (
    <div className="space-y-6">
      {announcements.length > 0 && (
        <div className="rounded-2xl border border-violet-500/30 bg-violet-500/10 p-4 space-y-1">
          <p className="text-xs font-semibold text-violet-600 dark:text-violet-300">
            {announcements[0].title}
          </p>
          <p className="text-xs text-slate-700 dark:text-slate-300">{announcements[0].body}</p>
        </div>
      )}

      <StoriesBar
        t={t}
        lang={lang}
        currentUser={currentUser}
        stories={stories}
        onPublishStory={onPublishStory}
        onViewStory={onViewStory}
        onDeleteStory={onDeleteStory}
      />

      <PostComposer t={t} currentUser={currentUser} onPublish={onCreatePost} />

      {/* Feed Filter Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-white/5 w-fit">
        {(
          [
            { id: 'all', label: t.feed.filterAll },
            { id: 'following', label: t.feed.filterFollowing },
            { id: 'saved', label: t.feed.filterSaved },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              filter === tab.id
                ? 'bg-white dark:bg-[#151a2a] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Posts List */}
      <div className="space-y-4">
        {visiblePosts.map((post) => (
          <PostCard
            key={post.id}
            t={t}
            lang={lang}
            post={post}
            currentUser={currentUser}
            comments={commentsByPost[post.id] || []}
            onReact={onReact}
            onAddComment={onAddComment}
            onShare={onSharePost}
            onToggleSave={onToggleSave}
            onEdit={onEditPost}
            onDelete={onDeletePost}
            onReport={onReportPost}
            onOpenAuthorProfile={onOpenAuthorProfile}
          />
        ))}

        {visiblePosts.length === 0 && !loadingPosts && (
          <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            {t.feed.noPosts}
          </div>
        )}

        {hasMorePosts && filter === 'all' && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              onClick={() => void onLoadMore()}
              disabled={loadingPosts}
              className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] text-xs font-semibold hover:border-violet-500/40 disabled:opacity-50"
            >
              {loadingPosts ? t.common.loading : t.feed.loadMore}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
