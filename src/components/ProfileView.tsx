import React, { useState } from 'react';
import { Camera, Edit3, MessageCircle, X } from 'lucide-react';
import { CommentItem, Language, PostItem, PostVisibility, ReactionType, UserProfile } from '../types/social';
import { Translations } from '../i18n/translations';
import { Avatar } from './Avatar';
import { PostCard } from './PostCard';

interface ProfileViewProps {
  t: Translations;
  lang: Language;
  profileUser: UserProfile;
  currentUser: UserProfile;
  posts: PostItem[];
  savedPostIds: Set<string>;
  commentsByPost: Record<string, CommentItem[]>;
  onUpdateProfile: (updates: {
    displayName: string;
    bio: string;
    privacyLevel: PostVisibility;
    avatarFile?: File;
    coverFile?: File;
  }) => Promise<void>;
  onOpenChat: (uid: string) => Promise<void>;
  onReact: (post: PostItem, type: ReactionType) => Promise<void>;
  onAddComment: (post: PostItem, content: string, parentCommentId?: string) => Promise<void>;
  onShare: (post: PostItem) => Promise<void>;
  onToggleSave: (post: PostItem) => Promise<void>;
  onEditPost: (postId: string, content: string, visibility: PostVisibility) => Promise<void>;
  onDeletePost: (postId: string) => Promise<void>;
  onReportPost: (post: PostItem) => void;
  onOpenAuthorProfile: (uid: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  t,
  lang,
  profileUser,
  currentUser,
  posts,
  savedPostIds,
  commentsByPost,
  onUpdateProfile,
  onOpenChat,
  onReact,
  onAddComment,
  onShare,
  onToggleSave,
  onEditPost,
  onDeletePost,
  onReportPost,
  onOpenAuthorProfile,
}) => {
  const isMe = profileUser.uid === currentUser.uid;
  const [tab, setTab] = useState<'posts' | 'saved'>('posts');
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState(profileUser.displayName);
  const [bio, setBio] = useState(profileUser.bio || '');
  const [privacyLevel, setPrivacyLevel] = useState<PostVisibility>(profileUser.privacyLevel);
  const [avatarFile, setAvatarFile] = useState<File | undefined>(undefined);
  const [coverFile, setCoverFile] = useState<File | undefined>(undefined);
  const [busy, setBusy] = useState(false);

  const userPosts = posts
    .filter((p) => p.authorId === profileUser.uid)
    .map((p) => ({ ...p, saved: savedPostIds.has(p.id) }));
  const savedPosts = posts
    .filter((p) => savedPostIds.has(p.id))
    .map((p) => ({ ...p, saved: true }));

  const displayedPosts = tab === 'posts' ? userPosts : savedPosts;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await onUpdateProfile({ displayName, bio, privacyLevel, avatarFile, coverFile });
      setEditing(false);
      setAvatarFile(undefined);
      setCoverFile(undefined);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Cover + Profile Header Card */}
      <section className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] overflow-hidden shadow-sm">
        <div className="relative h-48 sm:h-60 bg-[#080b14]">
          <img
            src={profileUser.coverURL || '/src/assets/images/cover_profile_nebula_1796882593825.jpg'}
            alt={`${profileUser.displayName} cover`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
        </div>

        <div className="px-6 pb-6 -mt-12 relative z-10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex items-end gap-4">
              <div className="rounded-full ring-4 ring-white dark:ring-[#0c0f18] bg-[#0c0f18]">
                <Avatar
                  src={profileUser.photoURL}
                  name={profileUser.displayName}
                  size="xl"
                  online={profileUser.online}
                  showOnline={profileUser.showOnlineStatus}
                />
              </div>
              <div className="pb-1">
                <h1 className="text-2xl font-bold">{profileUser.displayName}</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">@{profileUser.username}</p>
              </div>
            </div>

            {isMe ? (
              <button
                type="button"
                onClick={() => {
                  setDisplayName(profileUser.displayName);
                  setBio(profileUser.bio || '');
                  setPrivacyLevel(profileUser.privacyLevel);
                  setEditing(true);
                }}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 text-xs font-semibold flex items-center gap-2 hover:border-violet-500/40 whitespace-nowrap w-fit"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{t.profile.editProfile}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void onOpenChat(profileUser.uid)}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-xs font-semibold flex items-center gap-2 whitespace-nowrap w-fit"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>{t.friends.message}</span>
              </button>
            )}
          </div>

          {profileUser.bio && (
            <p className="text-sm text-slate-700 dark:text-slate-300 max-w-2xl leading-relaxed">{profileUser.bio}</p>
          )}

          {/* Counts */}
          <div className="flex flex-wrap items-center gap-6 pt-2 border-t border-slate-100 dark:border-white/10 text-sm font-mono-tabular">
            <div>
              <span className="font-bold text-slate-900 dark:text-white">{profileUser.friendsCount}</span>{' '}
              <span className="text-slate-500 dark:text-slate-400 font-sans">{t.profile.friends}</span>
            </div>
            <div>
              <span className="font-bold text-slate-900 dark:text-white">{profileUser.followersCount}</span>{' '}
              <span className="text-slate-500 dark:text-slate-400 font-sans">{t.profile.followers}</span>
            </div>
            <div>
              <span className="font-bold text-slate-900 dark:text-white">{profileUser.followingCount}</span>{' '}
              <span className="text-slate-500 dark:text-slate-400 font-sans">{t.profile.following}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Posts / Saved Tabs */}
      {isMe && (
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-white/5 w-fit">
          <button
            type="button"
            onClick={() => setTab('posts')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
              tab === 'posts'
                ? 'bg-white dark:bg-[#151a2a] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t.profile.postsTab} ({userPosts.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('saved')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
              tab === 'saved'
                ? 'bg-white dark:bg-[#151a2a] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {t.profile.savedTab} ({savedPosts.length})
          </button>
        </div>
      )}

      <div className="space-y-4">
        {displayedPosts.map((post) => (
          <PostCard
            key={post.id}
            t={t}
            lang={lang}
            post={post}
            currentUser={currentUser}
            comments={commentsByPost[post.id] || []}
            onReact={onReact}
            onAddComment={onAddComment}
            onShare={onShare}
            onToggleSave={onToggleSave}
            onEdit={onEditPost}
            onDelete={onDeletePost}
            onReport={onReportPost}
            onOpenAuthorProfile={onOpenAuthorProfile}
          />
        ))}
        {displayedPosts.length === 0 && (
          <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            {t.feed.noPosts}
          </div>
        )}
      </div>

      {/* Edit Profile Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <dialog
            open
            aria-label={t.profile.editProfile}
            className="w-full max-w-lg rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] text-slate-900 dark:text-slate-100 p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">{t.profile.editProfile}</h2>
              <button
                type="button"
                onClick={() => setEditing(false)}
                aria-label={t.common.close}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label htmlFor="edit-name" className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                  {t.auth.fullNameLabel}
                </label>
                <input
                  id="edit-name"
                  type="text"
                  required
                  maxLength={80}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="edit-bio" className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                  Bio
                </label>
                <textarea
                  id="edit-bio"
                  rows={3}
                  maxLength={280}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder={t.profile.bioPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="edit-privacy" className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                  {t.profile.privacyLabel}
                </label>
                <select
                  id="edit-privacy"
                  value={privacyLevel}
                  onChange={(e) => setPrivacyLevel(e.target.value as PostVisibility)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm"
                >
                  <option value="public" className="bg-white dark:bg-[#0c0f18]">{t.feed.visibilityPublic}</option>
                  <option value="friends" className="bg-white dark:bg-[#0c0f18]">{t.feed.visibilityFriends}</option>
                  <option value="private" className="bg-white dark:bg-[#0c0f18]">{t.feed.visibilityPrivate}</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium cursor-pointer">
                  <Camera className="w-4 h-4 text-violet-500" />
                  <span className="truncate">{avatarFile ? avatarFile.name : t.profile.changeAvatar}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setAvatarFile(e.target.files?.[0])}
                    className="sr-only"
                  />
                </label>
                <label className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium cursor-pointer">
                  <Camera className="w-4 h-4 text-blue-500" />
                  <span className="truncate">{coverFile ? coverFile.name : t.profile.changeCover}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setCoverFile(e.target.files?.[0])}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-sm font-medium"
                >
                  {t.feed.cancel}
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-sm font-semibold disabled:opacity-60"
                >
                  {t.feed.saveChanges}
                </button>
              </div>
            </form>
          </dialog>
        </div>
      )}
    </div>
  );
};
