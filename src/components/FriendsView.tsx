import React, { useState } from 'react';
import { MessageCircle, Search, UserCheck, UserMinus, UserPlus, X } from 'lucide-react';
import { FollowItem, FriendshipItem, UserProfile } from '../types/social';
import { Translations } from '../i18n/translations';
import { Avatar } from './Avatar';

interface FriendsViewProps {
  t: Translations;
  currentUser: UserProfile;
  users: UserProfile[];
  friendships: FriendshipItem[];
  follows: FollowItem[];
  blockedIds: Set<string>;
  onSendFriendRequest: (targetUid: string) => Promise<void>;
  onAcceptRequest: (friendship: FriendshipItem) => Promise<void>;
  onRejectOrRemove: (friendship: FriendshipItem) => Promise<void>;
  onToggleFollow: (targetUid: string, isFollowing: boolean) => Promise<void>;
  onOpenChat: (targetUid: string) => Promise<void>;
  onOpenProfile: (targetUid: string) => void;
}

export const FriendsView: React.FC<FriendsViewProps> = ({
  t,
  currentUser,
  users,
  friendships,
  follows,
  blockedIds,
  onSendFriendRequest,
  onAcceptRequest,
  onRejectOrRemove,
  onToggleFollow,
  onOpenChat,
  onOpenProfile,
}) => {
  const [tab, setTab] = useState<'friends' | 'requests' | 'sent' | 'discover' | 'following'>('discover');
  const [queryText, setQueryText] = useState('');

  const otherUsers = users.filter((u) => u.uid !== currentUser.uid && !blockedIds.has(u.uid));
  const followingSet = new Set(follows.filter((f) => f.followerId === currentUser.uid).map((f) => f.followingId));

  const findFriendshipWith = (uid: string) =>
    friendships.find((f) => f.users.includes(currentUser.uid) && f.users.includes(uid));

  const acceptedFriends = friendships.filter((f) => f.status === 'accepted');
  const incomingRequests = friendships.filter((f) => f.status === 'pending' && f.recipientId === currentUser.uid);
  const sentRequests = friendships.filter((f) => f.status === 'pending' && f.requesterId === currentUser.uid);

  const filterBySearch = (list: UserProfile[]) => {
    const q = queryText.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (u) => u.displayName.toLowerCase().includes(q) || u.username.toLowerCase().includes(q),
    );
  };

  const renderUserRow = (user: UserProfile) => {
    const friendship = findFriendshipWith(user.uid);
    const isFollowing = followingSet.has(user.uid);

    return (
      <div
        key={user.uid}
        className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <button
          type="button"
          onClick={() => onOpenProfile(user.uid)}
          className="flex items-center gap-3 text-left min-w-0"
        >
          <Avatar
            src={user.photoURL}
            name={user.displayName}
            size="md"
            online={user.online}
            showOnline={user.showOnlineStatus}
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">{user.displayName}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              @{user.username} · {user.followersCount} {t.profile.followers}
            </p>
          </div>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {!friendship && (
            <button
              type="button"
              onClick={() => void onSendFriendRequest(user.uid)}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{t.friends.addFriend}</span>
            </button>
          )}

          {friendship?.status === 'pending' && friendship.recipientId === currentUser.uid && (
            <>
              <button
                type="button"
                onClick={() => void onAcceptRequest(friendship)}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold whitespace-nowrap"
              >
                {t.friends.accept}
              </button>
              <button
                type="button"
                onClick={() => void onRejectOrRemove(friendship)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-medium whitespace-nowrap"
              >
                {t.friends.reject}
              </button>
            </>
          )}

          {friendship?.status === 'pending' && friendship.requesterId === currentUser.uid && (
            <button
              type="button"
              onClick={() => void onRejectOrRemove(friendship)}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap"
            >
              <X className="w-3.5 h-3.5" />
              <span>{t.friends.cancelRequest}</span>
            </button>
          )}

          {friendship?.status === 'accepted' && (
            <button
              type="button"
              onClick={() => void onRejectOrRemove(friendship)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-medium text-rose-500 hover:bg-rose-500/10 flex items-center gap-1.5 whitespace-nowrap"
            >
              <UserMinus className="w-3.5 h-3.5" />
              <span>{t.friends.removeFriend}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => void onToggleFollow(user.uid, isFollowing)}
            className={`px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 whitespace-nowrap ${
              isFollowing
                ? 'border-violet-500/40 bg-violet-500/10 text-violet-500'
                : 'border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>{isFollowing ? t.friends.following : t.friends.follow}</span>
          </button>

          <button
            type="button"
            onClick={() => void onOpenChat(user.uid)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/5 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>{t.friends.message}</span>
          </button>
        </div>
      </div>
    );
  };

  let displayUsers: UserProfile[] = [];
  if (tab === 'friends') {
    const friendIds = new Set(acceptedFriends.map((f) => f.users.find((id) => id !== currentUser.uid)!));
    displayUsers = filterBySearch(otherUsers.filter((u) => friendIds.has(u.uid)));
  } else if (tab === 'requests') {
    const reqIds = new Set(incomingRequests.map((f) => f.requesterId));
    displayUsers = filterBySearch(otherUsers.filter((u) => reqIds.has(u.uid)));
  } else if (tab === 'sent') {
    const sentIds = new Set(sentRequests.map((f) => f.recipientId));
    displayUsers = filterBySearch(otherUsers.filter((u) => sentIds.has(u.uid)));
  } else if (tab === 'following') {
    displayUsers = filterBySearch(otherUsers.filter((u) => followingSet.has(u.uid)));
  } else {
    displayUsers = filterBySearch(otherUsers);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">{t.friends.title}</h1>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <label htmlFor="friends-search" className="sr-only">
            {t.friends.searchPlaceholder}
          </label>
          <input
            id="friends-search"
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder={t.friends.searchPlaceholder}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] text-sm"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-white/5 overflow-x-auto">
        {(
          [
            { id: 'discover', label: t.friends.tabDiscover },
            { id: 'friends', label: `${t.friends.tabFriends} (${acceptedFriends.length})` },
            { id: 'requests', label: `${t.friends.tabRequests} (${incomingRequests.length})` },
            { id: 'sent', label: `${t.friends.tabSent} (${sentRequests.length})` },
            { id: 'following', label: `${t.friends.tabFollowing} (${followingSet.size})` },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              tab === item.id
                ? 'bg-white dark:bg-[#151a2a] text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {displayUsers.map(renderUserRow)}
        {displayUsers.length === 0 && (
          <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            {tab === 'requests' ? t.friends.emptyRequests : t.friends.emptyFriends}
          </div>
        )}
      </div>
    </div>
  );
};
