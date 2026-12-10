import React, { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, sendEmailVerification, User } from 'firebase/auth';
import { collection, DocumentSnapshot, getDocs, limit, query, where } from 'firebase/firestore';
import { auth, db } from './lib/firebase';
import { TRANSLATIONS } from './i18n/translations';
import {
  AdminLogItem,
  AnnouncementItem,
  AppView,
  BlockItem,
  CommentItem,
  ConversationItem,
  FollowItem,
  FriendshipItem,
  Language,
  MessageItem,
  NotificationItem,
  PostItem,
  PostVisibility,
  ReactionType,
  ReportItem,
  StoryItem,
  ThemeMode,
  UserPrivateInfo,
  UserProfile,
} from './types/social';
import {
  acceptFriendRequest,
  addPostComment,
  adminModerateReport,
  adminModerateUser,
  adminPublishAnnouncement,
  blockUserAccount,
  checkIsAdmin,
  createPost,
  deleteCurrentAccount,
  deletePost,
  deleteStory,
  editPost,
  ensureConversation,
  ensureUserProfile,
  fetchAdminDashboardData,
  fetchAnnouncements,
  fetchPostsPage,
  fetchPublicUsers,
  loginWithEmailPassword,
  logoutCurrentUser,
  markMessagesSeen,
  markNotificationsRead,
  publishStory,
  recordStoryView,
  registerUserPushToken,
  registerWithEmailPassword,
  removeOrCancelFriendship,
  sendChatMessage,
  sendFriendRequest,
  sendPasswordReset,
  setConversationTyping,
  sharePostToFeed,
  signInWithGooglePopup,
  softDeleteMessage,
  submitModerationReport,
  subscribeActiveStories,
  subscribeConversationMessages,
  subscribeConversations,
  subscribeFollows,
  subscribeFriendships,
  subscribeNotifications,
  subscribeBlocks,
  toggleFollowUser,
  togglePostReaction,
  toggleSavedPost,
  unblockUserAccount,
  updateUserPrivatePrefs,
  updateUserProfileData,
  uploadMediaFile,
} from './services/socialService';
import {
  PREVIEW_ADMIN_LOGS,
  PREVIEW_ANNOUNCEMENTS,
  PREVIEW_COMMENTS,
  PREVIEW_CONVERSATIONS,
  PREVIEW_FOLLOWS,
  PREVIEW_FRIENDSHIPS,
  PREVIEW_ME_UID,
  PREVIEW_MESSAGES,
  PREVIEW_NOTIFICATIONS,
  PREVIEW_POSTS,
  PREVIEW_PRIVATE_INFO,
  PREVIEW_REPORTS,
  PREVIEW_STORIES,
  PREVIEW_USERS,
} from './data/previewSeed';
import { AuthScreen } from './components/AuthScreen';
import { Navigation, TopBar } from './components/Navigation';
import { FeedView } from './components/FeedView';
import { FriendsView } from './components/FriendsView';
import { MessengerView } from './components/MessengerView';
import { ProfileView } from './components/ProfileView';
import { NotificationsView } from './components/NotificationsView';
import { SettingsView } from './components/SettingsView';
import { AdminDashboard } from './components/AdminDashboard';
import { PostComposer } from './components/PostComposer';
import { ReportModal } from './components/ReportModal';
import { Avatar } from './components/Avatar';
import { ClientRateLimiter, getPairId } from './utils/validation';

function readFileAsDataUrl(file: File | Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [previewMode, setPreviewMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  });

  const [lang, setLang] = useState<Language>('en');
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [activeView, setActiveView] = useState<AppView>('feed');
  const [viewedProfileUid, setViewedProfileUid] = useState<string | null>(null);

  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [privateInfo, setPrivateInfo] = useState<UserPrivateInfo | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [lastPostDoc, setLastPostDoc] = useState<DocumentSnapshot | null>(null);
  const [hasMorePosts, setHasMorePosts] = useState(false);
  const [loadingPosts, setLoadingPosts] = useState(false);

  const [commentsByPost, setCommentsByPost] = useState<Record<string, CommentItem[]>>({});
  const [savedPostIds, setSavedPostIds] = useState<Set<string>>(new Set());
  const [stories, setStories] = useState<StoryItem[]>([]);
  const [friendships, setFriendships] = useState<FriendshipItem[]>([]);
  const [follows, setFollows] = useState<FollowItem[]>([]);
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messagesByConv, setMessagesByConv] = useState<Record<string, MessageItem[]>>({});
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [blocks, setBlocks] = useState<BlockItem[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);

  const [adminData, setAdminData] = useState<{
    totalUsers: number;
    activeUsers: number;
    totalPosts: number;
    totalMessages: number;
    users: UserProfile[];
    reports: ReportItem[];
    logs: AdminLogItem[];
  }>({
    totalUsers: 0,
    activeUsers: 0,
    totalPosts: 0,
    totalMessages: 0,
    users: [],
    reports: [],
    logs: [],
  });

  const [reportTarget, setReportTarget] = useState<{
    type: 'post' | 'user' | 'message';
    id: string;
    label: string;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const rateLimiter = useRef(new ClientRateLimiter());
  const t = TRANSLATIONS[lang];

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 3500);
  };

  // Sync Tailwind .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Seed preview sandbox when previewMode is active and no firebaseUser
  useEffect(() => {
    if (!previewMode || firebaseUser) return;
    setCurrentUser(PREVIEW_USERS[0]);
    setPrivateInfo(PREVIEW_PRIVATE_INFO);
    setIsAdmin(true);
    setUsers(PREVIEW_USERS);
    setPosts(PREVIEW_POSTS);
    const groupedComments: Record<string, CommentItem[]> = {};
    for (const c of PREVIEW_COMMENTS) {
      groupedComments[c.postId] = groupedComments[c.postId] || [];
      groupedComments[c.postId].push(c);
    }
    setCommentsByPost(groupedComments);
    setStories(PREVIEW_STORIES);
    setFriendships(PREVIEW_FRIENDSHIPS);
    setFollows(PREVIEW_FOLLOWS);
    setConversations(PREVIEW_CONVERSATIONS);
    setActiveConvId(PREVIEW_CONVERSATIONS[0].id);
    setMessagesByConv(PREVIEW_MESSAGES);
    setNotifications(PREVIEW_NOTIFICATIONS);
    setAnnouncements(PREVIEW_ANNOUNCEMENTS);
    setAdminData({
      totalUsers: PREVIEW_USERS.length,
      activeUsers: PREVIEW_USERS.filter((u) => u.accountStatus === 'active').length,
      totalPosts: PREVIEW_POSTS.length,
      totalMessages: Object.values(PREVIEW_MESSAGES).reduce((sum, arr) => sum + arr.length, 0),
      users: PREVIEW_USERS,
      reports: PREVIEW_REPORTS,
      logs: PREVIEW_ADMIN_LOGS,
    });
  }, [previewMode, firebaseUser]);

  // Real Firebase Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setAuthReady(true);
        return;
      }
      setPreviewMode(false);
      try {
        const [{ profile, privateInfo: priv }, adminFlag] = await Promise.all([
          ensureUserProfile(user),
          checkIsAdmin(user),
        ]);
        setCurrentUser(profile);
        setPrivateInfo(priv);
        setLang(priv.language);
        setTheme(priv.theme);
        setIsAdmin(adminFlag);
      } catch (err) {
        console.error('Failed loading profile:', err);
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, []);

  // Load initial public feed, users, saved posts, and real-time listeners when authenticated via Firebase
  const firebaseUid = firebaseUser?.uid;
  useEffect(() => {
    if (!authReady || !firebaseUid || previewMode) return;

    let cancelled = false;

    const loadInitial = async () => {
      setLoadingPosts(true);
      try {
        const [page, publicUsers, anns, savedSnap] = await Promise.all([
          fetchPostsPage(15, null),
          fetchPublicUsers(50),
          fetchAnnouncements(),
          getDocs(query(collection(db, 'savedPosts'), where('userId', '==', firebaseUid), limit(100))),
        ]);
        if (cancelled) return;
        setPosts(page.posts);
        setLastPostDoc(page.lastDoc);
        setHasMorePosts(page.hasMore);
        setUsers(publicUsers);
        setAnnouncements(anns);
        setSavedPostIds(new Set(savedSnap.docs.map((d) => String(d.data().postId))));

        // Hydrate reactions for loaded posts
        if (page.posts.length > 0) {
          const reactionSnap = await getDocs(
            query(collection(db, 'reactions'), where('userId', '==', firebaseUid), limit(100)),
          );
          if (!cancelled) {
            const myMap = new Map<string, ReactionType>();
            reactionSnap.docs.forEach((d) => {
              myMap.set(String(d.data().postId), d.data().type as ReactionType);
            });
            setPosts((prev) => prev.map((p) => ({ ...p, myReaction: myMap.get(p.id) || null })));
          }
        }
      } finally {
        if (!cancelled) setLoadingPosts(false);
      }
    };

    void loadInitial();

    const unsubStories = subscribeActiveStories(setStories);
    const unsubFriends = subscribeFriendships(firebaseUid, setFriendships);
    const unsubFollows = subscribeFollows(firebaseUid, setFollows);
    const unsubConvs = subscribeConversations(firebaseUid, setConversations);
    const unsubNotifs = subscribeNotifications(firebaseUid, setNotifications);
    const unsubBlocks = subscribeBlocks(firebaseUid, setBlocks);

    return () => {
      cancelled = true;
      unsubStories();
      unsubFriends();
      unsubFollows();
      unsubConvs();
      unsubNotifs();
      unsubBlocks();
    };
  }, [authReady, firebaseUid, previewMode]);

  // Subscribe to messages for active conversation in Firebase mode
  useEffect(() => {
    if (!firebaseUid || !activeConvId || previewMode) return;
    const unsub = subscribeConversationMessages(activeConvId, (msgs) => {
      setMessagesByConv((prev) => ({ ...prev, [activeConvId]: msgs }));
      const unseenIds = msgs
        .filter((m) => m.senderId !== firebaseUid && !m.seen)
        .map((m) => m.id);
      if (unseenIds.length > 0) {
        void markMessagesSeen(activeConvId, firebaseUid, unseenIds);
      }
    });
    return unsub;
  }, [firebaseUid, activeConvId, previewMode]);

  // Fetch comments for loaded posts in Firebase mode
  useEffect(() => {
    if (!firebaseUid || previewMode || posts.length === 0) return;
    let active = true;
    const loadComments = async () => {
      const next: Record<string, CommentItem[]> = {};
      await Promise.all(
        posts.slice(0, 12).map(async (post) => {
          const snap = await getDocs(
            query(collection(db, 'comments'), where('postId', '==', post.id), limit(30)),
          );
          next[post.id] = snap.docs
            .map((d) => ({
              id: d.id,
              postId: d.data().postId,
              parentCommentId: d.data().parentCommentId,
              authorId: d.data().authorId,
              authorName: d.data().authorName,
              authorUsername: d.data().authorUsername,
              authorPhotoURL: d.data().authorPhotoURL,
              content: d.data().content,
              createdAt: d.data().createdAt?.toMillis?.() || Date.now(),
            }))
            .sort((a, b) => a.createdAt - b.createdAt);
        }),
      );
      if (active) setCommentsByPost(next);
    };
    void loadComments();
    return () => {
      active = false;
    };
  }, [firebaseUid, previewMode, posts.length]);

  // Load Admin Dashboard stats when navigating to admin view
  useEffect(() => {
    if (activeView !== 'admin' || !isAdmin || previewMode || !firebaseUid) return;
    void fetchAdminDashboardData().then(setAdminData);
  }, [activeView, isAdmin, previewMode, firebaseUid]);

  const usersById = useMemo(() => {
    const map: Record<string, UserProfile> = {};
    for (const u of users) map[u.uid] = u;
    if (currentUser) map[currentUser.uid] = currentUser;
    return map;
  }, [users, currentUser]);

  const blockedIds = useMemo(() => new Set(blocks.map((b) => b.blockedId)), [blocks]);
  const followingIds = useMemo(
    () => new Set(follows.filter((f) => f.followerId === currentUser?.uid).map((f) => f.followingId)),
    [follows, currentUser?.uid],
  );

  const unreadInboxCount = useMemo(() => {
    if (!currentUser) return 0;
    return conversations.reduce((sum, c) => sum + (c.unreadCounts?.[currentUser.uid] || 0), 0);
  }, [conversations, currentUser]);

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications],
  );

  const handleToggleLanguage = (nextLang: Language) => {
    setLang(nextLang);
    if (firebaseUser && privateInfo && !previewMode) {
      void updateUserPrivatePrefs(firebaseUser.uid, { language: nextLang });
      setPrivateInfo({ ...privateInfo, language: nextLang });
    }
  };

  const handleToggleTheme = () => {
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    if (firebaseUser && privateInfo && !previewMode) {
      void updateUserPrivatePrefs(firebaseUser.uid, { theme: next });
      setPrivateInfo({ ...privateInfo, theme: next });
    }
  };

  // Show loading screen until auth state resolves
  if (!authReady && !previewMode) {
    return (
      <div className="min-h-screen bg-[#05060a] text-slate-100 flex items-center justify-center">
        <p className="text-sm text-slate-400">{t.common.loading}</p>
      </div>
    );
  }

  // Show Auth screen if neither signed in nor in Preview mode
  if (!currentUser || !privateInfo) {
    return (
      <AuthScreen
        t={t}
        lang={lang}
        theme={theme}
        onToggleLanguage={handleToggleLanguage}
        onToggleTheme={handleToggleTheme}
        onGoogleSignIn={async () => {
          const { profile, privateInfo: priv } = await signInWithGooglePopup();
          setCurrentUser(profile);
          setPrivateInfo(priv);
        }}
        onEmailSignIn={async (email, password) => {
          const { profile, privateInfo: priv } = await loginWithEmailPassword(email, password);
          setCurrentUser(profile);
          setPrivateInfo(priv);
        }}
        onEmailSignUp={async ({ email, password, displayName, username, birthYear }) => {
          const { profile, privateInfo: priv } = await registerWithEmailPassword({
            email,
            password,
            displayName,
            username,
            birthYear,
            language: lang,
          });
          setCurrentUser(profile);
          setPrivateInfo(priv);
        }}
        onResetPassword={sendPasswordReset}
        onEnterPreview={() => setPreviewMode(true)}
      />
    );
  }

  if (currentUser.accountStatus !== 'active') {
    return (
      <div className="min-h-screen bg-[#05060a] text-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md rounded-3xl border border-rose-500/30 bg-[#0c0f18] p-8 text-center space-y-4">
          <h1 className="text-xl font-bold text-rose-400">Account {currentUser.accountStatus}</h1>
          <p className="text-sm text-slate-300">
            Your account has been {currentUser.accountStatus} by SocialX moderation.
          </p>
          <button
            type="button"
            onClick={() => void logoutCurrentUser(currentUser.uid)}
            className="px-4 py-2 rounded-xl bg-white/10 text-sm font-medium"
          >
            {t.settings.logout}
          </button>
        </div>
      </div>
    );
  }

  // Handlers supporting both Live Firebase & Interactive Preview Mode
  const handleCreatePost = async ({
    content,
    files,
    visibility,
  }: {
    content: string;
    files: File[];
    visibility: PostVisibility;
  }) => {
    if (!rateLimiter.current.allow('create_post', 5, 60_000)) {
      throw new Error('Slow down: too many posts in one minute.');
    }

    if (previewMode) {
      const urls = await Promise.all(files.map((f) => readFileAsDataUrl(f)));
      const newPost: PostItem = {
        id: `post_local_${Date.now()}`,
        authorId: currentUser.uid,
        authorName: currentUser.displayName,
        authorUsername: currentUser.username,
        authorPhotoURL: currentUser.photoURL,
        content: content.trim(),
        mediaUrls: urls,
        visibility,
        reactionCount: 0,
        commentCount: 0,
        shareCount: 0,
        myReaction: null,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setPosts((prev) => [newPost, ...prev]);
      setActiveView('feed');
      return;
    }

    const mediaUrls = await Promise.all(
      files.map((file) => uploadMediaFile('posts', file, currentUser.uid, undefined, file.name)),
    );
    const id = await createPost({ author: currentUser, content, mediaUrls, visibility });
    const newPost: PostItem = {
      id,
      authorId: currentUser.uid,
      authorName: currentUser.displayName,
      authorUsername: currentUser.username,
      authorPhotoURL: currentUser.photoURL,
      content: content.trim(),
      mediaUrls,
      visibility,
      reactionCount: 0,
      commentCount: 0,
      shareCount: 0,
      myReaction: null,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setPosts((prev) => [newPost, ...prev]);
    setActiveView('feed');
  };

  const handleEditPost = async (postId: string, content: string, visibility: PostVisibility) => {
    if (!previewMode) await editPost(postId, content, visibility);
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, content, visibility, updatedAt: Date.now() } : p)),
    );
  };

  const handleDeletePost = async (postId: string) => {
    if (!previewMode) await deletePost(postId);
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  };

  const handleReact = async (post: PostItem, type: ReactionType) => {
    const prevType = post.myReaction || null;
    const nextType = prevType === type ? null : type;
    const delta = prevType && !nextType ? -1 : !prevType && nextType ? 1 : 0;

    setPosts((prev) =>
      prev.map((p) =>
        p.id === post.id
          ? { ...p, myReaction: nextType, reactionCount: Math.max(0, p.reactionCount + delta) }
          : p,
      ),
    );
    if (!previewMode) {
      await togglePostReaction(post.id, post.authorId, currentUser, type, prevType);
    }
  };

  const handleAddComment = async (post: PostItem, content: string, parentCommentId?: string) => {
    if (!rateLimiter.current.allow('comment', 10, 60_000)) {
      showToast('Please wait a few seconds before commenting again.');
      return;
    }
    const localComment: CommentItem = {
      id: `c_${Date.now()}`,
      postId: post.id,
      parentCommentId,
      authorId: currentUser.uid,
      authorName: currentUser.displayName,
      authorUsername: currentUser.username,
      authorPhotoURL: currentUser.photoURL,
      content: content.trim(),
      createdAt: Date.now(),
    };
    setCommentsByPost((prev) => ({
      ...prev,
      [post.id]: [...(prev[post.id] || []), localComment],
    }));
    setPosts((prev) => prev.map((p) => (p.id === post.id ? { ...p, commentCount: p.commentCount + 1 } : p)));
    if (!previewMode) {
      await addPostComment({
        postId: post.id,
        postAuthorId: post.authorId,
        author: currentUser,
        content,
        parentCommentId,
      });
    }
  };

  const handleSharePost = async (post: PostItem) => {
    if (previewMode) {
      const shared: PostItem = {
        ...post,
        id: `share_${Date.now()}`,
        authorId: currentUser.uid,
        authorName: currentUser.displayName,
        authorUsername: currentUser.username,
        authorPhotoURL: currentUser.photoURL,
        content: `Shared from @${post.authorUsername}: ${post.content}`,
        reactionCount: 0,
        commentCount: 0,
        shareCount: 0,
        myReaction: null,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setPosts((prev) => [shared, ...prev.map((p) => (p.id === post.id ? { ...p, shareCount: p.shareCount + 1 } : p))]);
      showToast('Shared to your feed');
      return;
    }
    await sharePostToFeed(post, currentUser);
    const page = await fetchPostsPage(15, null);
    setPosts(page.posts);
    setLastPostDoc(page.lastDoc);
    setHasMorePosts(page.hasMore);
  };

  const handleToggleSave = async (post: PostItem) => {
    const currentlySaved = savedPostIds.has(post.id);
    setSavedPostIds((prev) => {
      const next = new Set(prev);
      if (currentlySaved) next.delete(post.id);
      else next.add(post.id);
      return next;
    });
    if (!previewMode) {
      await toggleSavedPost(currentUser.uid, post.id, currentlySaved);
    }
  };

  const handlePublishStory = async (file: File, caption: string) => {
    if (previewMode) {
      const dataUrl = await readFileAsDataUrl(file);
      const story: StoryItem = {
        id: `story_${Date.now()}`,
        authorId: currentUser.uid,
        authorName: currentUser.displayName,
        authorUsername: currentUser.username,
        authorPhotoURL: currentUser.photoURL,
        mediaUrl: dataUrl,
        caption,
        viewCount: 0,
        expiresAt: Date.now() + 24 * 60 * 60 * 1000,
        createdAt: Date.now(),
      };
      setStories((prev) => [story, ...prev]);
      return;
    }
    const url = await uploadMediaFile('stories', file, currentUser.uid, undefined, file.name);
    await publishStory(currentUser, url, caption);
  };

  const handleViewStory = (story: StoryItem) => {
    if (previewMode) {
      if (!story.viewedByMe) {
        setStories((prev) =>
          prev.map((s) => (s.id === story.id ? { ...s, viewCount: s.viewCount + 1, viewedByMe: true } : s)),
        );
      }
      return;
    }
    void recordStoryView(story.id, currentUser.uid);
  };

  const handleDeleteStory = async (storyId: string) => {
    setStories((prev) => prev.filter((s) => s.id !== storyId));
    if (!previewMode) await deleteStory(storyId);
  };

  const handleSendFriendRequest = async (targetUid: string) => {
    if (previewMode) {
      const id = getPairId(currentUser.uid, targetUid);
      setFriendships((prev) => [
        ...prev,
        {
          id,
          users: currentUser.uid < targetUid ? [currentUser.uid, targetUid] : [targetUid, currentUser.uid],
          requesterId: currentUser.uid,
          recipientId: targetUid,
          status: 'pending',
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ]);
      return;
    }
    await sendFriendRequest(currentUser, targetUid);
  };

  const handleAcceptRequest = async (friendship: FriendshipItem) => {
    if (previewMode) {
      setFriendships((prev) =>
        prev.map((f) => (f.id === friendship.id ? { ...f, status: 'accepted', updatedAt: Date.now() } : f)),
      );
      setCurrentUser((prev) => (prev ? { ...prev, friendsCount: prev.friendsCount + 1 } : prev));
      return;
    }
    await acceptFriendRequest(friendship, currentUser);
  };

  const handleRejectOrRemoveFriendship = async (friendship: FriendshipItem) => {
    if (previewMode) {
      setFriendships((prev) => prev.filter((f) => f.id !== friendship.id));
      if (friendship.status === 'accepted') {
        setCurrentUser((prev) => (prev ? { ...prev, friendsCount: Math.max(0, prev.friendsCount - 1) } : prev));
      }
      return;
    }
    await removeOrCancelFriendship(friendship);
  };

  const handleToggleFollow = async (targetUid: string, isFollowing: boolean) => {
    if (previewMode) {
      if (isFollowing) {
        setFollows((prev) => prev.filter((f) => !(f.followerId === currentUser.uid && f.followingId === targetUid)));
        setCurrentUser((prev) => (prev ? { ...prev, followingCount: Math.max(0, prev.followingCount - 1) } : prev));
      } else {
        setFollows((prev) => [
          ...prev,
          { id: `${currentUser.uid}_${targetUid}`, followerId: currentUser.uid, followingId: targetUid, createdAt: Date.now() },
        ]);
        setCurrentUser((prev) => (prev ? { ...prev, followingCount: prev.followingCount + 1 } : prev));
      }
      return;
    }
    await toggleFollowUser(currentUser.uid, targetUid, isFollowing);
  };

  const handleOpenChat = async (targetUid: string) => {
    if (previewMode) {
      const existing = conversations.find((c) => c.participantIds.includes(targetUid));
      if (existing) {
        setActiveConvId(existing.id);
      } else {
        const newId = getPairId(currentUser.uid, targetUid);
        const newConv: ConversationItem = {
          id: newId,
          participantIds: [currentUser.uid, targetUid],
          lastMessageText: '',
          lastMessageType: 'text',
          lastMessageSenderId: '',
          unreadCounts: { [currentUser.uid]: 0, [targetUid]: 0 },
          lastMessageAt: Date.now(),
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        setConversations((prev) => [newConv, ...prev]);
        setActiveConvId(newId);
      }
      setActiveView('inbox');
      return;
    }
    const convId = await ensureConversation(currentUser.uid, targetUid);
    setActiveConvId(convId);
    setActiveView('inbox');
  };

  const handleSendMessage = async (params: {
    conversationId: string;
    recipientId: string;
    type: 'text' | 'image' | 'voice';
    text: string;
    file?: File | Blob;
    durationSec?: number;
  }) => {
    if (!rateLimiter.current.allow('message', 20, 60_000)) {
      showToast('Message rate limit reached. Wait a moment.');
      return;
    }
    if (previewMode) {
      const mediaUrl = params.file ? await readFileAsDataUrl(params.file) : undefined;
      const msg: MessageItem = {
        id: `m_${Date.now()}`,
        conversationId: params.conversationId,
        senderId: currentUser.uid,
        text: params.text.trim(),
        type: params.type,
        mediaUrl,
        durationSec: params.durationSec,
        delivered: true,
        seen: false,
        deleted: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      setMessagesByConv((prev) => ({
        ...prev,
        [params.conversationId]: [...(prev[params.conversationId] || []), msg],
      }));
      const preview =
        params.type === 'image' ? 'Sent a photo' : params.type === 'voice' ? 'Sent a voice message' : params.text;
      setConversations((prev) =>
        prev.map((c) =>
          c.id === params.conversationId
            ? { ...c, lastMessageText: preview, lastMessageType: params.type, lastMessageAt: Date.now() }
            : c,
        ),
      );
      return;
    }

    let mediaUrl: string | undefined;
    if (params.file) {
      const ext = params.type === 'voice' ? 'webm' : 'jpg';
      mediaUrl = await uploadMediaFile(
        'messages',
        params.file,
        currentUser.uid,
        params.conversationId,
        `msg_${Date.now()}.${ext}`,
      );
    }
    const conv = conversations.find((c) => c.id === params.conversationId);
    await sendChatMessage({
      conversationId: params.conversationId,
      sender: currentUser,
      recipientId: params.recipientId,
      type: params.type,
      text: params.text,
      mediaUrl,
      durationSec: params.durationSec,
      currentUnreadForRecipient: conv?.unreadCounts?.[params.recipientId] || 0,
    });
  };

  const handleDeleteMessage = async (conversationId: string, messageId: string) => {
    if (previewMode) {
      setMessagesByConv((prev) => ({
        ...prev,
        [conversationId]: (prev[conversationId] || []).map((m) =>
          m.id === messageId ? { ...m, deleted: true, text: '' } : m,
        ),
      }));
      return;
    }
    await softDeleteMessage(conversationId, messageId);
  };

  const handleUpdateProfile = async (updates: {
    displayName: string;
    bio: string;
    privacyLevel: PostVisibility;
    avatarFile?: File;
    coverFile?: File;
  }) => {
    if (previewMode) {
      const photoURL = updates.avatarFile ? await readFileAsDataUrl(updates.avatarFile) : currentUser.photoURL;
      const coverURL = updates.coverFile ? await readFileAsDataUrl(updates.coverFile) : currentUser.coverURL;
      setCurrentUser({
        ...currentUser,
        displayName: updates.displayName,
        bio: updates.bio,
        privacyLevel: updates.privacyLevel,
        photoURL,
        coverURL,
      });
      return;
    }

    let photoURL = currentUser.photoURL;
    let coverURL = currentUser.coverURL;
    if (updates.avatarFile) {
      photoURL = await uploadMediaFile('avatars', updates.avatarFile, currentUser.uid, undefined, 'avatar.jpg');
    }
    if (updates.coverFile) {
      coverURL = await uploadMediaFile('covers', updates.coverFile, currentUser.uid, undefined, 'cover.jpg');
    }
    await updateUserProfileData(currentUser.uid, {
      displayName: updates.displayName,
      bio: updates.bio,
      privacyLevel: updates.privacyLevel,
      photoURL,
      coverURL,
    });
    setCurrentUser({
      ...currentUser,
      displayName: updates.displayName,
      bio: updates.bio,
      privacyLevel: updates.privacyLevel,
      photoURL,
      coverURL,
    });
  };

  const profileToDisplay = (viewedProfileUid && usersById[viewedProfileUid]) || currentUser;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#05060a] text-slate-900 dark:text-slate-100 flex flex-col">
      {previewMode && (
        <div className="bg-violet-950/90 text-violet-100 text-[11px] px-4 py-1.5 flex items-center justify-between gap-2 border-b border-violet-500/30">
          <span className="truncate">{t.auth.previewBanner}</span>
          <button
            type="button"
            onClick={() => {
              setPreviewMode(false);
              setCurrentUser(null);
              setPrivateInfo(null);
            }}
            className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 font-semibold whitespace-nowrap shrink-0"
          >
            {t.auth.exitPreview}
          </button>
        </div>
      )}

      {!previewMode && firebaseUser && !firebaseUser.emailVerified && (
        <div className="bg-amber-500/15 border-b border-amber-500/30 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2">
          <span>{t.auth.verifyEmailNotice}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void sendEmailVerification(firebaseUser).then(() => showToast('Verification email sent.'))}
              className="px-3 py-1 rounded-lg bg-amber-500/20 font-semibold"
            >
              {t.auth.resendVerification}
            </button>
            <button
              type="button"
              onClick={() => void firebaseUser.reload().then(() => window.location.reload())}
              className="px-3 py-1 rounded-lg bg-amber-600 text-white font-semibold"
            >
              {t.auth.refreshStatus}
            </button>
          </div>
        </div>
      )}

      <TopBar
        t={t}
        lang={lang}
        theme={theme}
        activeView={activeView}
        onNavigate={(view) => {
          if (view === 'profile') setViewedProfileUid(currentUser.uid);
          setActiveView(view);
        }}
        currentUser={currentUser}
        unreadInboxCount={unreadInboxCount}
        unreadNotificationsCount={unreadNotificationsCount}
        isAdmin={isAdmin}
        onToggleLanguage={() => handleToggleLanguage(lang === 'en' ? 'bn' : 'en')}
        onToggleTheme={handleToggleTheme}
      />

      <div className="flex-1 flex flex-col lg:flex-row max-w-[1440px] w-full mx-auto">
        <Navigation
          t={t}
          lang={lang}
          theme={theme}
          activeView={activeView}
          onNavigate={(view) => {
            if (view === 'profile') setViewedProfileUid(currentUser.uid);
            setActiveView(view);
          }}
          currentUser={currentUser}
          unreadInboxCount={unreadInboxCount}
          unreadNotificationsCount={unreadNotificationsCount}
          isAdmin={isAdmin}
          onToggleLanguage={() => handleToggleLanguage(lang === 'en' ? 'bn' : 'en')}
          onToggleTheme={handleToggleTheme}
        />

        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-8">
          <div className={activeView === 'inbox' ? 'max-w-5xl mx-auto' : 'max-w-2xl mx-auto'}>
            {activeView === 'feed' && (
              <FeedView
                t={t}
                lang={lang}
                currentUser={currentUser}
                posts={posts}
                stories={stories}
                announcements={announcements}
                commentsByPost={commentsByPost}
                followingIds={followingIds}
                savedPostIds={savedPostIds}
                blockedIds={blockedIds}
                hasMorePosts={hasMorePosts}
                loadingPosts={loadingPosts}
                onLoadMore={async () => {
                  if (previewMode || !lastPostDoc) return;
                  setLoadingPosts(true);
                  try {
                    const next = await fetchPostsPage(15, lastPostDoc);
                    setPosts((prev) => [...prev, ...next.posts]);
                    setLastPostDoc(next.lastDoc);
                    setHasMorePosts(next.hasMore);
                  } finally {
                    setLoadingPosts(false);
                  }
                }}
                onCreatePost={handleCreatePost}
                onEditPost={handleEditPost}
                onDeletePost={handleDeletePost}
                onReact={handleReact}
                onAddComment={handleAddComment}
                onSharePost={handleSharePost}
                onToggleSave={handleToggleSave}
                onReportPost={(post) =>
                  setReportTarget({ type: 'post', id: post.id, label: `${t.feed.reportPost} · @${post.authorUsername}` })
                }
                onPublishStory={handlePublishStory}
                onViewStory={handleViewStory}
                onDeleteStory={handleDeleteStory}
                onOpenAuthorProfile={(uid) => {
                  setViewedProfileUid(uid);
                  setActiveView('profile');
                }}
              />
            )}

            {activeView === 'create' && (
              <div className="space-y-4">
                <h1 className="text-2xl font-bold">{t.nav.create}</h1>
                <PostComposer t={t} currentUser={currentUser} onPublish={handleCreatePost} autoFocus />
              </div>
            )}

            {activeView === 'friends' && (
              <FriendsView
                t={t}
                currentUser={currentUser}
                users={users}
                friendships={friendships}
                follows={follows}
                blockedIds={blockedIds}
                onSendFriendRequest={handleSendFriendRequest}
                onAcceptRequest={handleAcceptRequest}
                onRejectOrRemove={handleRejectOrRemoveFriendship}
                onToggleFollow={handleToggleFollow}
                onOpenChat={handleOpenChat}
                onOpenProfile={(uid) => {
                  setViewedProfileUid(uid);
                  setActiveView('profile');
                }}
              />
            )}

            {activeView === 'inbox' && (
              <MessengerView
                t={t}
                lang={lang}
                currentUser={currentUser}
                usersById={usersById}
                conversations={conversations}
                activeConversationId={activeConvId}
                messages={activeConvId ? messagesByConv[activeConvId] || [] : []}
                blockedIds={blockedIds}
                onSelectConversation={(id) => {
                  setActiveConvId(id || null);
                  if (id && previewMode) {
                    setConversations((prev) =>
                      prev.map((c) =>
                        c.id === id ? { ...c, unreadCounts: { ...c.unreadCounts, [currentUser.uid]: 0 } } : c,
                      ),
                    );
                  }
                }}
                onSendMessage={handleSendMessage}
                onTyping={(convId, isTyping) => {
                  if (!previewMode) void setConversationTyping(convId, isTyping ? currentUser.uid : '');
                }}
                onDeleteMessage={handleDeleteMessage}
                onBlockUser={async (uid) => {
                  if (previewMode) {
                    setBlocks((prev) => [...prev, { id: `${currentUser.uid}_${uid}`, blockerId: currentUser.uid, blockedId: uid, createdAt: Date.now() }]);
                  } else {
                    await blockUserAccount(currentUser.uid, uid);
                  }
                }}
                onUnblockUser={async (uid) => {
                  if (previewMode) {
                    setBlocks((prev) => prev.filter((b) => b.blockedId !== uid));
                  } else {
                    await unblockUserAccount(currentUser.uid, uid);
                  }
                }}
                onReportUser={(target) =>
                  setReportTarget({ type: 'user', id: target.uid, label: `${t.inbox.reportUser} · @${target.username}` })
                }
              />
            )}

            {activeView === 'profile' && (
              <ProfileView
                t={t}
                lang={lang}
                profileUser={profileToDisplay}
                currentUser={currentUser}
                posts={posts}
                savedPostIds={savedPostIds}
                commentsByPost={commentsByPost}
                onUpdateProfile={handleUpdateProfile}
                onOpenChat={handleOpenChat}
                onReact={handleReact}
                onAddComment={handleAddComment}
                onShare={handleSharePost}
                onToggleSave={handleToggleSave}
                onEditPost={handleEditPost}
                onDeletePost={handleDeletePost}
                onReportPost={(post) =>
                  setReportTarget({ type: 'post', id: post.id, label: `${t.feed.reportPost} · @${post.authorUsername}` })
                }
                onOpenAuthorProfile={(uid) => {
                  setViewedProfileUid(uid);
                  setActiveView('profile');
                }}
              />
            )}

            {activeView === 'notifications' && (
              <NotificationsView
                t={t}
                lang={lang}
                notifications={notifications}
                announcements={announcements}
                onMarkAllRead={async () => {
                  const unread = notifications.filter((n) => !n.read).map((n) => n.id);
                  setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
                  if (!previewMode) await markNotificationsRead(unread);
                }}
                onClickNotification={(n) => {
                  if (!n.read) {
                    setNotifications((prev) => prev.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
                    if (!previewMode) void markNotificationsRead([n.id]);
                  }
                  if (n.type === 'message') setActiveView('inbox');
                  else if (n.type === 'friend_request' || n.type === 'friend_accepted') setActiveView('friends');
                  else setActiveView('feed');
                }}
              />
            )}

            {activeView === 'settings' && (
              <SettingsView
                t={t}
                lang={lang}
                theme={theme}
                currentUser={currentUser}
                privateInfo={privateInfo}
                blocks={blocks}
                usersById={usersById}
                onChangeLanguage={handleToggleLanguage}
                onToggleTheme={handleToggleTheme}
                onUpdatePrivacy={async (privacyLevel, showOnlineStatus) => {
                  setCurrentUser({ ...currentUser, privacyLevel, showOnlineStatus });
                  if (!previewMode) await updateUserProfileData(currentUser.uid, { privacyLevel, showOnlineStatus });
                }}
                onUpdateNotificationPrefs={async (pushNotifications, emailNotifications) => {
                  setPrivateInfo({ ...privateInfo, pushNotifications, emailNotifications });
                  if (!previewMode) {
                    await updateUserPrivatePrefs(currentUser.uid, { pushNotifications, emailNotifications });
                    if (pushNotifications) void registerUserPushToken(currentUser.uid);
                  }
                }}
                onUnblock={async (blockedId) => {
                  if (previewMode) setBlocks((prev) => prev.filter((b) => b.blockedId !== blockedId));
                  else await unblockUserAccount(currentUser.uid, blockedId);
                }}
                onGoToProfile={() => {
                  setViewedProfileUid(currentUser.uid);
                  setActiveView('profile');
                }}
                onLogout={async () => {
                  if (previewMode) {
                    setPreviewMode(false);
                    setCurrentUser(null);
                    setPrivateInfo(null);
                  } else {
                    await logoutCurrentUser(currentUser.uid);
                    setCurrentUser(null);
                    setPrivateInfo(null);
                  }
                }}
                onDeleteAccount={async () => {
                  if (previewMode) {
                    setPreviewMode(false);
                    setCurrentUser(null);
                    setPrivateInfo(null);
                  } else {
                    await deleteCurrentAccount(currentUser.uid, currentUser.username);
                    setCurrentUser(null);
                    setPrivateInfo(null);
                  }
                }}
              />
            )}

            {activeView === 'admin' && (
              <AdminDashboard
                t={t}
                lang={lang}
                isAdmin={isAdmin}
                stats={{
                  totalUsers: adminData.totalUsers,
                  activeUsers: adminData.activeUsers,
                  totalPosts: adminData.totalPosts,
                  totalMessages: adminData.totalMessages,
                }}
                users={adminData.users}
                reports={adminData.reports}
                logs={adminData.logs}
                onModerateUser={async (uid, accountStatus) => {
                  if (previewMode) {
                    setAdminData((prev) => ({
                      ...prev,
                      users: prev.users.map((u) => (u.uid === uid ? { ...u, accountStatus } : u)),
                    }));
                    return;
                  }
                  await adminModerateUser(currentUser.uid, uid, accountStatus);
                  setAdminData(await fetchAdminDashboardData());
                }}
                onModerateReport={async (report, status, removePost) => {
                  if (previewMode) {
                    setAdminData((prev) => ({
                      ...prev,
                      reports: prev.reports.map((r) => (r.id === report.id ? { ...r, status } : r)),
                    }));
                    if (removePost && report.targetType === 'post') {
                      setPosts((prev) => prev.filter((p) => p.id !== report.targetId));
                    }
                    return;
                  }
                  await adminModerateReport(currentUser.uid, report, status, removePost);
                  setAdminData(await fetchAdminDashboardData());
                }}
                onPublishAnnouncement={async (title, body, priority) => {
                  if (previewMode) {
                    setAnnouncements((prev) => [
                      { id: `ann_${Date.now()}`, authorId: currentUser.uid, title, body, priority, createdAt: Date.now() },
                      ...prev,
                    ]);
                    showToast('Announcement published.');
                    return;
                  }
                  await adminPublishAnnouncement(currentUser.uid, title, body, priority);
                  setAnnouncements(await fetchAnnouncements());
                  setAdminData(await fetchAdminDashboardData());
                }}
              />
            )}
          </div>
        </main>

        {/* Right Discovery Rail on xl Desktop */}
        {activeView !== 'inbox' && activeView !== 'admin' && (
          <aside className="hidden xl:block w-72 shrink-0 sticky top-16 h-[calc(100vh-4rem)] border-l border-slate-200 dark:border-white/10 p-5 space-y-6 overflow-y-auto">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {t.friends.suggestedUsers}
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveView('friends')}
                  className="text-xs font-medium text-violet-500 hover:underline"
                >
                  See all
                </button>
              </div>
              <div className="space-y-3">
                {users
                  .filter((u) => u.uid !== currentUser.uid && !blockedIds.has(u.uid))
                  .slice(0, 4)
                  .map((u) => (
                    <div key={u.uid} className="flex items-center justify-between gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setViewedProfileUid(u.uid);
                          setActiveView('profile');
                        }}
                        className="flex items-center gap-2.5 min-w-0 text-left"
                      >
                        <Avatar
                          src={u.photoURL}
                          name={u.displayName}
                          size="sm"
                          online={u.online}
                          showOnline={u.showOnlineStatus}
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold truncate">{u.displayName}</p>
                          <p className="text-[11px] text-slate-500 truncate">@{u.username}</p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleOpenChat(u.uid)}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-white/10 text-[11px] font-medium hover:border-violet-500/40 whitespace-nowrap"
                      >
                        {t.friends.message}
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          </aside>
        )}
      </div>

      {reportTarget && (
        <ReportModal
          t={t}
          targetLabel={reportTarget.label}
          onClose={() => setReportTarget(null)}
          onSubmit={async (reason, details) => {
            if (previewMode) {
              setAdminData((prev) => ({
                ...prev,
                reports: [
                  {
                    id: `rep_${Date.now()}`,
                    reporterId: currentUser.uid,
                    targetType: reportTarget.type,
                    targetId: reportTarget.id,
                    reason,
                    details,
                    status: 'pending',
                    createdAt: Date.now(),
                    updatedAt: Date.now(),
                  },
                  ...prev.reports,
                ],
              }));
              showToast(t.common.reportSubmitted);
              return;
            }
            await submitModerationReport({
              reporterId: currentUser.uid,
              targetType: reportTarget.type,
              targetId: reportTarget.id,
              reason,
              details,
            });
            showToast(t.common.reportSubmitted);
          }}
        />
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 right-4 z-50 rounded-2xl border border-violet-500/30 bg-[#0c0f18] text-white px-4 py-3 text-xs font-medium shadow-2xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
