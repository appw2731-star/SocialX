export type Language = 'en' | 'bn';
export type ThemeMode = 'dark' | 'light';
export type ReactionType = 'like' | 'love' | 'haha' | 'wow' | 'sad' | 'angry';
export type PostVisibility = 'public' | 'friends' | 'private';
export type AccountStatus = 'active' | 'suspended' | 'banned';

export type AppView =
  | 'feed'
  | 'friends'
  | 'create'
  | 'inbox'
  | 'profile'
  | 'notifications'
  | 'settings'
  | 'admin';

export interface UserProfile {
  uid: string;
  displayName: string;
  username: string;
  photoURL?: string;
  coverURL?: string;
  bio?: string;
  friendsCount: number;
  followersCount: number;
  followingCount: number;
  accountStatus: AccountStatus;
  privacyLevel: PostVisibility;
  showOnlineStatus: boolean;
  online: boolean;
  lastSeenAt?: number;
  createdAt: number;
  updatedAt: number;
}

export interface UserPrivateInfo {
  uid: string;
  email: string;
  birthYear: number;
  language: Language;
  theme: ThemeMode;
  pushNotifications: boolean;
  emailNotifications: boolean;
  fcmToken?: string;
  updatedAt: number;
}

export interface PostItem {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorPhotoURL?: string;
  content: string;
  mediaUrls: string[];
  visibility: PostVisibility;
  reactionCount: number;
  commentCount: number;
  shareCount: number;
  sharedFromPostId?: string;
  sharedPostPreview?: {
    authorName: string;
    authorUsername: string;
    content: string;
    mediaUrls: string[];
  };
  myReaction?: ReactionType | null;
  reactionBreakdown?: Partial<Record<ReactionType, number>>;
  saved?: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface CommentItem {
  id: string;
  postId: string;
  parentCommentId?: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorPhotoURL?: string;
  content: string;
  createdAt: number;
}

export interface FriendshipItem {
  id: string;
  users: [string, string];
  requesterId: string;
  recipientId: string;
  status: 'pending' | 'accepted';
  createdAt: number;
  updatedAt: number;
}

export interface FollowItem {
  id: string;
  followerId: string;
  followingId: string;
  createdAt: number;
}

export interface ConversationItem {
  id: string;
  participantIds: [string, string];
  lastMessageText: string;
  lastMessageType: 'text' | 'image' | 'voice';
  lastMessageSenderId: string;
  typingUid?: string;
  unreadCounts: Record<string, number>;
  lastMessageAt: number;
  createdAt: number;
  updatedAt: number;
}

export interface MessageItem {
  id: string;
  conversationId: string;
  senderId: string;
  text: string;
  type: 'text' | 'image' | 'voice';
  mediaUrl?: string;
  durationSec?: number;
  delivered: boolean;
  seen: boolean;
  deleted: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface StoryItem {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername: string;
  authorPhotoURL?: string;
  mediaUrl: string;
  caption?: string;
  viewCount: number;
  viewedByMe?: boolean;
  expiresAt: number;
  createdAt: number;
}

export interface NotificationItem {
  id: string;
  recipientId: string;
  actorId: string;
  actorName: string;
  actorPhotoURL?: string;
  type:
    | 'friend_request'
    | 'friend_accepted'
    | 'reaction'
    | 'comment'
    | 'reply'
    | 'message'
    | 'mention'
    | 'announcement';
  targetId?: string;
  message: string;
  read: boolean;
  createdAt: number;
}

export interface ReportItem {
  id: string;
  reporterId: string;
  targetType: 'post' | 'user' | 'message';
  targetId: string;
  reason: string;
  details?: string;
  status: 'pending' | 'reviewed' | 'dismissed' | 'actioned';
  createdAt: number;
  updatedAt: number;
}

export interface AnnouncementItem {
  id: string;
  authorId: string;
  title: string;
  body: string;
  priority: 'normal' | 'important';
  createdAt: number;
}

export interface AdminLogItem {
  id: string;
  adminId: string;
  action: string;
  targetType: 'user' | 'post' | 'report' | 'announcement';
  targetId: string;
  reason?: string;
  createdAt: number;
}

export interface BlockItem {
  id: string;
  blockerId: string;
  blockedId: string;
  createdAt: number;
}
