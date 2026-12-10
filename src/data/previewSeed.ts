import {
  AdminLogItem,
  AnnouncementItem,
  CommentItem,
  ConversationItem,
  FollowItem,
  FriendshipItem,
  MessageItem,
  NotificationItem,
  PostItem,
  ReportItem,
  StoryItem,
  UserPrivateInfo,
  UserProfile,
} from '../types/social';

export const PREVIEW_ME_UID = 'preview_rafi_01';

const now = Date.now();
const mins = (m: number) => now - m * 60 * 1000;
const hours = (h: number) => now - h * 60 * 60 * 1000;

export const PREVIEW_USERS: UserProfile[] = [
  {
    uid: PREVIEW_ME_UID,
    displayName: 'Rafiul Karim',
    username: 'rafi_arch',
    photoURL: '/src/assets/images/avatar_rafi_1796882591179.jpg',
    coverURL: '/src/assets/images/cover_profile_nebula_1796882593825.jpg',
    bio: 'Building distributed systems & bilingual interfaces in Dhaka. Coffee, architecture, and open web.',
    friendsCount: 2,
    followersCount: 148,
    followingCount: 64,
    accountStatus: 'active',
    privacyLevel: 'public',
    showOnlineStatus: true,
    online: true,
    lastSeenAt: now,
    createdAt: hours(720),
    updatedAt: now,
  },
  {
    uid: 'preview_maya_02',
    displayName: 'Maya Rahman',
    username: 'maya.ux',
    photoURL: '/src/assets/images/avatar_maya_1796882591832.jpg',
    coverURL: '/src/assets/images/hero_auth_backdrop_1796882592412.jpg',
    bio: 'Product Designer · Typography, Bengali UI systems & dark glassmorphism.',
    friendsCount: 34,
    followersCount: 412,
    followingCount: 120,
    accountStatus: 'active',
    privacyLevel: 'public',
    showOnlineStatus: true,
    online: true,
    lastSeenAt: mins(2),
    createdAt: hours(900),
    updatedAt: mins(2),
  },
  {
    uid: 'preview_tanvir_03',
    displayName: 'Tanvir Ahmed',
    username: 'tanvir.dev',
    bio: 'Full-stack engineer exploring real-time Firestore & Capacitor mobile builds.',
    friendsCount: 19,
    followersCount: 95,
    followingCount: 80,
    accountStatus: 'active',
    privacyLevel: 'public',
    showOnlineStatus: true,
    online: false,
    lastSeenAt: hours(3),
    createdAt: hours(500),
    updatedAt: hours(3),
  },
  {
    uid: 'preview_nusrat_04',
    displayName: 'Nusrat Jahan',
    username: 'nusrat_art',
    bio: 'Architectural photography & nocturnal cityscapes.',
    friendsCount: 41,
    followersCount: 290,
    followingCount: 112,
    accountStatus: 'active',
    privacyLevel: 'public',
    showOnlineStatus: true,
    online: true,
    lastSeenAt: mins(8),
    createdAt: hours(600),
    updatedAt: mins(8),
  },
];

export const PREVIEW_PRIVATE_INFO: UserPrivateInfo = {
  uid: PREVIEW_ME_UID,
  email: 'rafiul@socialx.app',
  birthYear: 1998,
  language: 'en',
  theme: 'dark',
  pushNotifications: true,
  emailNotifications: true,
  updatedAt: now,
};

export const PREVIEW_POSTS: PostItem[] = [
  {
    id: 'post_preview_1',
    authorId: 'preview_maya_02',
    authorName: 'Maya Rahman',
    authorUsername: 'maya.ux',
    authorPhotoURL: '/src/assets/images/avatar_maya_1796882591832.jpg',
    content:
      'Evening light after rain across the glass boulevard. Designing SocialX with bilingual Bengali & English typography has been a joy — @rafi_arch what do you think of the contrast?',
    mediaUrls: ['/src/assets/images/post_city_future_1796882592868.jpg'],
    visibility: 'public',
    reactionCount: 24,
    commentCount: 2,
    shareCount: 3,
    myReaction: 'love',
    createdAt: mins(28),
    updatedAt: mins(28),
  },
  {
    id: 'post_preview_2',
    authorId: PREVIEW_ME_UID,
    authorName: 'Rafiul Karim',
    authorUsername: 'rafi_arch',
    authorPhotoURL: '/src/assets/images/avatar_rafi_1796882591179.jpg',
    content:
      'রিয়েল-টাইম মেসেজিং, ২৪ ঘণ্টার স্টোরি এবং বাংলা-ইংরেজি সাপোর্ট নিয়ে SocialX এখন প্রস্তুত! কেমন লাগছে নতুন ইন্টারফেস?',
    mediaUrls: [],
    visibility: 'public',
    reactionCount: 16,
    commentCount: 1,
    shareCount: 2,
    myReaction: null,
    createdAt: hours(2),
    updatedAt: hours(2),
  },
  {
    id: 'post_preview_3',
    authorId: 'preview_nusrat_04',
    authorName: 'Nusrat Jahan',
    authorUsername: 'nusrat_art',
    content: 'Refining dark basalt & electric indigo color grading for our upcoming photography journal.',
    mediaUrls: ['/src/assets/images/cover_profile_nebula_1796882593825.jpg'],
    visibility: 'public',
    reactionCount: 31,
    commentCount: 0,
    shareCount: 5,
    myReaction: 'wow',
    createdAt: hours(6),
    updatedAt: hours(6),
  },
];

export const PREVIEW_COMMENTS: CommentItem[] = [
  {
    id: 'c_1',
    postId: 'post_preview_1',
    authorId: PREVIEW_ME_UID,
    authorName: 'Rafiul Karim',
    authorUsername: 'rafi_arch',
    authorPhotoURL: '/src/assets/images/avatar_rafi_1796882591179.jpg',
    content: 'The reflections and contrast feel crisp without overpowering the text!',
    createdAt: mins(20),
  },
  {
    id: 'c_2',
    postId: 'post_preview_1',
    parentCommentId: 'c_1',
    authorId: 'preview_maya_02',
    authorName: 'Maya Rahman',
    authorUsername: 'maya.ux',
    authorPhotoURL: '/src/assets/images/avatar_maya_1796882591832.jpg',
    content: 'Thanks Rafi! Also adding 24h stories with live view counts next.',
    createdAt: mins(14),
  },
  {
    id: 'c_3',
    postId: 'post_preview_2',
    authorId: 'preview_maya_02',
    authorName: 'Maya Rahman',
    authorUsername: 'maya.ux',
    authorPhotoURL: '/src/assets/images/avatar_maya_1796882591832.jpg',
    content: 'অসাধারণ হয়েছে! বাংলা ফন্ট খুব পরিষ্কার দেখাচ্ছে।',
    createdAt: hours(1),
  },
];

export const PREVIEW_STORIES: StoryItem[] = [
  {
    id: 'story_1',
    authorId: 'preview_maya_02',
    authorName: 'Maya Rahman',
    authorUsername: 'maya.ux',
    authorPhotoURL: '/src/assets/images/avatar_maya_1796882591832.jpg',
    mediaUrl: '/src/assets/images/post_city_future_1796882592868.jpg',
    caption: 'Rainy evening walk in the city',
    viewCount: 18,
    expiresAt: now + 18 * 60 * 60 * 1000,
    createdAt: hours(6),
  },
  {
    id: 'story_2',
    authorId: 'preview_nusrat_04',
    authorName: 'Nusrat Jahan',
    authorUsername: 'nusrat_art',
    mediaUrl: '/src/assets/images/cover_profile_nebula_1796882593825.jpg',
    caption: 'Horizon study · 24h',
    viewCount: 11,
    expiresAt: now + 20 * 60 * 60 * 1000,
    createdAt: hours(4),
  },
];

export const PREVIEW_FRIENDSHIPS: FriendshipItem[] = [
  {
    id: `${PREVIEW_ME_UID}_preview_maya_02`,
    users: [PREVIEW_ME_UID, 'preview_maya_02'],
    requesterId: PREVIEW_ME_UID,
    recipientId: 'preview_maya_02',
    status: 'accepted',
    createdAt: hours(240),
    updatedAt: hours(230),
  },
  {
    id: `${PREVIEW_ME_UID}_preview_tanvir_03`,
    users: [PREVIEW_ME_UID, 'preview_tanvir_03'],
    requesterId: 'preview_tanvir_03',
    recipientId: PREVIEW_ME_UID,
    status: 'pending',
    createdAt: hours(5),
    updatedAt: hours(5),
  },
];

export const PREVIEW_FOLLOWS: FollowItem[] = [
  {
    id: `${PREVIEW_ME_UID}_preview_maya_02`,
    followerId: PREVIEW_ME_UID,
    followingId: 'preview_maya_02',
    createdAt: hours(200),
  },
];

export const PREVIEW_CONVERSATIONS: ConversationItem[] = [
  {
    id: 'conv_maya_rafi',
    participantIds: [PREVIEW_ME_UID, 'preview_maya_02'],
    lastMessageText: 'Did you test the Bengali voice note recorder?',
    lastMessageType: 'text',
    lastMessageSenderId: 'preview_maya_02',
    unreadCounts: { [PREVIEW_ME_UID]: 1, preview_maya_02: 0 },
    lastMessageAt: mins(6),
    createdAt: hours(72),
    updatedAt: mins(6),
  },
];

export const PREVIEW_MESSAGES: Record<string, MessageItem[]> = {
  conv_maya_rafi: [
    {
      id: 'm_1',
      conversationId: 'conv_maya_rafi',
      senderId: PREVIEW_ME_UID,
      text: 'Just deployed the new Firestore security rules and Messenger UI.',
      type: 'text',
      delivered: true,
      seen: true,
      deleted: false,
      createdAt: mins(18),
      updatedAt: mins(18),
    },
    {
      id: 'm_2',
      conversationId: 'conv_maya_rafi',
      senderId: 'preview_maya_02',
      text: 'Did you test the Bengali voice note recorder?',
      type: 'text',
      delivered: true,
      seen: false,
      deleted: false,
      createdAt: mins(6),
      updatedAt: mins(6),
    },
  ],
};

export const PREVIEW_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n_1',
    recipientId: PREVIEW_ME_UID,
    actorId: 'preview_tanvir_03',
    actorName: 'Tanvir Ahmed',
    type: 'friend_request',
    targetId: `${PREVIEW_ME_UID}_preview_tanvir_03`,
    message: 'Tanvir Ahmed sent you a friend request.',
    read: false,
    createdAt: hours(5),
  },
  {
    id: 'n_2',
    recipientId: PREVIEW_ME_UID,
    actorId: 'preview_maya_02',
    actorName: 'Maya Rahman',
    actorPhotoURL: '/src/assets/images/avatar_maya_1796882591832.jpg',
    type: 'mention',
    targetId: 'post_preview_1',
    message: 'Maya Rahman mentioned you in a post.',
    read: false,
    createdAt: mins(28),
  },
];

export const PREVIEW_ANNOUNCEMENTS: AnnouncementItem[] = [
  {
    id: 'ann_1',
    authorId: PREVIEW_ME_UID,
    title: 'Welcome to SocialX',
    body: 'Switch seamlessly between English and বাংলা in Settings, share 24h stories, and send encrypted real-time voice messages.',
    priority: 'important',
    createdAt: hours(12),
  },
];

export const PREVIEW_REPORTS: ReportItem[] = [
  {
    id: 'rep_1',
    reporterId: 'preview_maya_02',
    targetType: 'post',
    targetId: 'post_preview_3',
    reason: 'Off-topic check',
    details: 'Sample moderation queue item for admin review.',
    status: 'pending',
    createdAt: hours(4),
    updatedAt: hours(4),
  },
];

export const PREVIEW_ADMIN_LOGS: AdminLogItem[] = [
  {
    id: 'log_1',
    adminId: PREVIEW_ME_UID,
    action: 'publish_announcement',
    targetType: 'announcement',
    targetId: 'ann_1',
    createdAt: hours(12),
  },
];
