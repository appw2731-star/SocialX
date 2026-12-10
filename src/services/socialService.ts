import {
  createUserWithEmailAndPassword,
  deleteUser,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  DocumentSnapshot,
  getCountFromServer,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  requestFcmToken,
  storage,
} from '../lib/firebase';
import {
  AdminLogItem,
  AnnouncementItem,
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
} from '../types/social';
import {
  BLUEPRINT_BOUNDS,
  checkSpamContent,
  extractMentions,
  getPairId,
  normalizeUsername,
  sanitizeText,
  validateBirthYear,
  validateUsername,
} from '../utils/validation';

function tsToMs(value: unknown): number {
  if (value instanceof Timestamp) return value.toMillis();
  if (typeof value === 'number') return value;
  if (value && typeof (value as { toMillis?: () => number }).toMillis === 'function') {
    return (value as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

export async function compressImageForUpload(file: File, maxDimension = 1440): Promise<Blob> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file;
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      if (width <= maxDimension && height <= maxDimension) {
        resolve(file);
        return;
      }
      if (width > height) {
        height = Math.round((height * maxDimension) / width);
        width = maxDimension;
      } else {
        width = Math.round((width * maxDimension) / height);
        height = maxDimension;
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          resolve(blob || file);
        },
        'image/jpeg',
        0.84,
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

export async function uploadMediaFile(
  folder: 'avatars' | 'covers' | 'posts' | 'stories' | 'messages',
  file: File | Blob,
  uid: string,
  conversationId?: string,
  filenameHint = 'media.jpg',
): Promise<string> {
  const processed = file instanceof File ? await compressImageForUpload(file) : file;
  const safeName = `${Date.now()}_${filenameHint.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const path =
    folder === 'messages' && conversationId
      ? `messages/${conversationId}/${uid}/${safeName}`
      : `${folder}/${uid}/${safeName}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, processed);
  return getDownloadURL(storageRef);
}

// ============================================================================
// AUTHENTICATION & USER PROFILE
// ============================================================================

export async function ensureUserProfile(
  firebaseUser: User,
  overrides?: { displayName?: string; username?: string; birthYear?: number; language?: Language },
): Promise<{ profile: UserProfile; privateInfo: UserPrivateInfo }> {
  const uid = firebaseUser.uid;
  const userDocRef = doc(db, 'users', uid);
  const privateDocRef = doc(db, 'users', uid, 'private', 'info');

  let existingUserSnap: DocumentSnapshot;
  try {
    existingUserSnap = await getDoc(userDocRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${uid}`);
  }

  if (existingUserSnap.exists()) {
    const data = existingUserSnap.data();
    let privSnap: DocumentSnapshot | null = null;
    try {
      privSnap = await getDoc(privateDocRef);
    } catch {
      privSnap = null;
    }
    const pData = privSnap?.exists() ? privSnap.data() : null;
    const profile: UserProfile = {
      uid: data.uid,
      displayName: data.displayName,
      username: data.username,
      photoURL: data.photoURL || undefined,
      coverURL: data.coverURL || undefined,
      bio: data.bio || '',
      friendsCount: data.friendsCount ?? 0,
      followersCount: data.followersCount ?? 0,
      followingCount: data.followingCount ?? 0,
      accountStatus: data.accountStatus || 'active',
      privacyLevel: data.privacyLevel || 'public',
      showOnlineStatus: data.showOnlineStatus ?? true,
      online: true,
      lastSeenAt: tsToMs(data.lastSeenAt),
      createdAt: tsToMs(data.createdAt),
      updatedAt: tsToMs(data.updatedAt),
    };
    const privateInfo: UserPrivateInfo = {
      uid,
      email: pData?.email || firebaseUser.email || '',
      birthYear: pData?.birthYear || 2000,
      language: pData?.language || 'en',
      theme: pData?.theme || 'dark',
      pushNotifications: pData?.pushNotifications ?? true,
      emailNotifications: pData?.emailNotifications ?? false,
      fcmToken: pData?.fcmToken,
      updatedAt: tsToMs(pData?.updatedAt),
    };
    if (firebaseUser.emailVerified) {
      updateDoc(userDocRef, { online: true, lastSeenAt: serverTimestamp(), updatedAt: serverTimestamp() }).catch(
        () => {},
      );
    }
    return { profile, privateInfo };
  }

  const rawName = overrides?.displayName || firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'SocialX User';
  const displayName = sanitizeText(rawName, BLUEPRINT_BOUNDS.DISPLAY_NAME_MAX);
  let candidateUsername = normalizeUsername(
    overrides?.username || firebaseUser.email?.split('@')[0] || `user_${uid.slice(0, 6)}`,
  );
  if (candidateUsername.length < 3) {
    candidateUsername = `user_${uid.slice(0, 6).toLowerCase()}`;
  }

  // Ensure unique username
  const usernameRef = doc(db, 'usernames', candidateUsername);
  const usernameSnap = await getDoc(usernameRef);
  if (usernameSnap.exists() && usernameSnap.data().uid !== uid) {
    candidateUsername = `${candidateUsername.slice(0, 22)}_${uid.slice(0, 5).toLowerCase()}`;
  }

  const birthYear = overrides?.birthYear ?? 2000;
  const language: Language = overrides?.language ?? 'en';

  const batch = writeBatch(db);
  batch.set(doc(db, 'usernames', candidateUsername), {
    uid,
    username: candidateUsername,
    createdAt: serverTimestamp(),
  });
  batch.set(userDocRef, {
    uid,
    displayName,
    username: candidateUsername,
    ...(firebaseUser.photoURL ? { photoURL: firebaseUser.photoURL } : {}),
    bio: '',
    friendsCount: 0,
    followersCount: 0,
    followingCount: 0,
    accountStatus: 'active',
    privacyLevel: 'public',
    showOnlineStatus: true,
    online: true,
    lastSeenAt: serverTimestamp(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.set(privateDocRef, {
    uid,
    email: firebaseUser.email || '',
    birthYear,
    language,
    theme: 'dark',
    pushNotifications: true,
    emailNotifications: false,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
  }

  const now = Date.now();
  return {
    profile: {
      uid,
      displayName,
      username: candidateUsername,
      photoURL: firebaseUser.photoURL || undefined,
      bio: '',
      friendsCount: 0,
      followersCount: 0,
      followingCount: 0,
      accountStatus: 'active',
      privacyLevel: 'public',
      showOnlineStatus: true,
      online: true,
      lastSeenAt: now,
      createdAt: now,
      updatedAt: now,
    },
    privateInfo: {
      uid,
      email: firebaseUser.email || '',
      birthYear,
      language,
      theme: 'dark',
      pushNotifications: true,
      emailNotifications: false,
      updatedAt: now,
    },
  };
}

export async function signInWithGooglePopup() {
  const cred = await signInWithPopup(auth, googleProvider);
  return ensureUserProfile(cred.user);
}

export async function registerWithEmailPassword(params: {
  email: string;
  password: string;
  displayName: string;
  username: string;
  birthYear: number;
  language: Language;
}) {
  const unameCheck = validateUsername(params.username);
  if (!unameCheck.valid) throw new Error(unameCheck.reason);
  const ageCheck = validateBirthYear(params.birthYear);
  if (!ageCheck.valid) throw new Error(ageCheck.reason);

  const normalizedUsername = normalizeUsername(params.username);
  const cred = await createUserWithEmailAndPassword(auth, params.email.trim(), params.password);
  await updateProfile(cred.user, {
    displayName: sanitizeText(params.displayName, BLUEPRINT_BOUNDS.DISPLAY_NAME_MAX),
  });
  await sendEmailVerification(cred.user);
  return ensureUserProfile(cred.user, {
    displayName: params.displayName,
    username: normalizedUsername,
    birthYear: params.birthYear,
    language: params.language,
  });
}

export async function loginWithEmailPassword(email: string, password: string) {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return ensureUserProfile(cred.user);
}

export async function sendPasswordReset(email: string) {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function logoutCurrentUser(uid?: string) {
  if (uid && auth.currentUser?.emailVerified) {
    await updateDoc(doc(db, 'users', uid), {
      online: false,
      lastSeenAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }).catch(() => {});
  }
  await signOut(auth);
}

export async function updateUserProfileData(
  uid: string,
  updates: Partial<Pick<UserProfile, 'displayName' | 'bio' | 'photoURL' | 'coverURL' | 'privacyLevel' | 'showOnlineStatus'>>,
) {
  const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (updates.displayName !== undefined) {
    payload.displayName = sanitizeText(updates.displayName, BLUEPRINT_BOUNDS.DISPLAY_NAME_MAX);
  }
  if (updates.bio !== undefined) {
    payload.bio = sanitizeText(updates.bio, BLUEPRINT_BOUNDS.BIO_MAX);
  }
  if (updates.photoURL !== undefined) payload.photoURL = updates.photoURL;
  if (updates.coverURL !== undefined) payload.coverURL = updates.coverURL;
  if (updates.privacyLevel !== undefined) payload.privacyLevel = updates.privacyLevel;
  if (updates.showOnlineStatus !== undefined) payload.showOnlineStatus = updates.showOnlineStatus;

  try {
    await updateDoc(doc(db, 'users', uid), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function updateUserPrivatePrefs(
  uid: string,
  updates: Partial<Pick<UserPrivateInfo, 'language' | 'theme' | 'pushNotifications' | 'emailNotifications' | 'fcmToken'>>,
) {
  const payload: Record<string, unknown> = { ...updates, updatedAt: serverTimestamp() };
  try {
    await updateDoc(doc(db, 'users', uid, 'private', 'info'), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}/private/info`);
  }
}

export async function registerUserPushToken(uid: string) {
  const token = await requestFcmToken();
  if (token) {
    await updateUserPrivatePrefs(uid, { fcmToken: token, pushNotifications: true });
  }
  return token;
}

export async function deleteCurrentAccount(uid: string, username: string) {
  try {
    await deleteDoc(doc(db, 'users', uid, 'private', 'info')).catch(() => {});
    await deleteDoc(doc(db, 'usernames', username)).catch(() => {});
    await deleteDoc(doc(db, 'users', uid));
    if (auth.currentUser) {
      await deleteUser(auth.currentUser);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `users/${uid}`);
  }
}

export async function checkIsAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email === 'webrokib@gmail.com') return true;
  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    return adminSnap.exists();
  } catch {
    return false;
  }
}

// ============================================================================
// POSTS, REACTIONS, COMMENTS & SAVED POSTS
// ============================================================================

export async function fetchPostsPage(
  pageSize = 15,
  cursorDoc?: DocumentSnapshot | null,
): Promise<{ posts: PostItem[]; lastDoc: DocumentSnapshot | null; hasMore: boolean }> {
  try {
    const constraints = [
      where('visibility', '==', 'public'),
      orderBy('createdAt', 'desc'),
      limit(pageSize),
    ];
    const q = cursorDoc
      ? query(collection(db, 'posts'), ...constraints, startAfter(cursorDoc))
      : query(collection(db, 'posts'), ...constraints);
    const snap = await getDocs(q);
    const posts: PostItem[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        authorId: data.authorId,
        authorName: data.authorName,
        authorUsername: data.authorUsername,
        authorPhotoURL: data.authorPhotoURL,
        content: data.content,
        mediaUrls: data.mediaUrls || [],
        visibility: data.visibility,
        reactionCount: data.reactionCount ?? 0,
        commentCount: data.commentCount ?? 0,
        shareCount: data.shareCount ?? 0,
        sharedFromPostId: data.sharedFromPostId,
        createdAt: tsToMs(data.createdAt),
        updatedAt: tsToMs(data.updatedAt),
      };
    });
    return {
      posts,
      lastDoc: snap.docs.length > 0 ? snap.docs[snap.docs.length - 1] : null,
      hasMore: snap.docs.length === pageSize,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'posts');
  }
}

export async function createPost(params: {
  author: UserProfile;
  content: string;
  mediaUrls: string[];
  visibility: PostVisibility;
  sharedFromPostId?: string;
}): Promise<string> {
  const spamCheck = checkSpamContent(params.content);
  if (!spamCheck.ok) throw new Error(spamCheck.reason);

  const postRef = doc(collection(db, 'posts'));
  const cleanContent = sanitizeText(params.content, BLUEPRINT_BOUNDS.POST_CONTENT_MAX);
  const payload: Record<string, unknown> = {
    authorId: params.author.uid,
    authorName: params.author.displayName,
    authorUsername: params.author.username,
    ...(params.author.photoURL ? { authorPhotoURL: params.author.photoURL } : {}),
    content: cleanContent,
    mediaUrls: params.mediaUrls.slice(0, BLUEPRINT_BOUNDS.POST_MAX_IMAGES),
    visibility: params.visibility,
    reactionCount: 0,
    commentCount: 0,
    shareCount: 0,
    ...(params.sharedFromPostId ? { sharedFromPostId: params.sharedFromPostId } : {}),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(postRef, payload);
    // Notify @mentioned users
    const mentions = extractMentions(cleanContent);
    for (const uname of mentions) {
      const unameDoc = await getDoc(doc(db, 'usernames', uname));
      if (unameDoc.exists()) {
        const targetUid = unameDoc.data().uid as string;
        if (targetUid && targetUid !== params.author.uid) {
          await createNotification({
            recipientId: targetUid,
            actor: params.author,
            type: 'mention',
            targetId: postRef.id,
            message: `${params.author.displayName} mentioned you in a post.`,
          });
        }
      }
    }
    return postRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `posts/${postRef.id}`);
  }
}

export async function editPost(postId: string, content: string, visibility: PostVisibility) {
  const spamCheck = checkSpamContent(content);
  if (!spamCheck.ok) throw new Error(spamCheck.reason);
  try {
    await updateDoc(doc(db, 'posts', postId), {
      content: sanitizeText(content, BLUEPRINT_BOUNDS.POST_CONTENT_MAX),
      visibility,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `posts/${postId}`);
  }
}

export async function deletePost(postId: string) {
  try {
    await deleteDoc(doc(db, 'posts', postId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `posts/${postId}`);
  }
}

export async function togglePostReaction(
  postId: string,
  postAuthorId: string,
  actor: UserProfile,
  nextType: ReactionType,
  currentType: ReactionType | null | undefined,
) {
  const reactionId = `${postId}_${actor.uid}`;
  const reactionRef = doc(db, 'reactions', reactionId);
  const postRef = doc(db, 'posts', postId);
  const batch = writeBatch(db);

  try {
    if (currentType === nextType) {
      batch.delete(reactionRef);
      batch.update(postRef, { reactionCount: increment(-1), updatedAt: serverTimestamp() });
    } else if (currentType) {
      batch.update(reactionRef, { type: nextType });
    } else {
      batch.set(reactionRef, {
        postId,
        userId: actor.uid,
        type: nextType,
        createdAt: serverTimestamp(),
      });
      batch.update(postRef, { reactionCount: increment(1), updatedAt: serverTimestamp() });
    }
    await batch.commit();

    if (!currentType && postAuthorId !== actor.uid) {
      await createNotification({
        recipientId: postAuthorId,
        actor,
        type: 'reaction',
        targetId: postId,
        message: `${actor.displayName} reacted (${nextType}) to your post.`,
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `reactions/${reactionId}`);
  }
}

export function subscribePostComments(postId: string, onData: (comments: CommentItem[]) => void) {
  const q = query(
    collection(db, 'comments'),
    where('postId', '==', postId),
    orderBy('createdAt', 'asc'),
    limit(100),
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            postId: data.postId,
            parentCommentId: data.parentCommentId,
            authorId: data.authorId,
            authorName: data.authorName,
            authorUsername: data.authorUsername,
            authorPhotoURL: data.authorPhotoURL,
            content: data.content,
            createdAt: tsToMs(data.createdAt),
          };
        }),
      );
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'comments'),
  );
}

export async function addPostComment(params: {
  postId: string;
  postAuthorId: string;
  author: UserProfile;
  content: string;
  parentCommentId?: string;
}) {
  const clean = sanitizeText(params.content, BLUEPRINT_BOUNDS.COMMENT_MAX);
  if (!clean) throw new Error('Comment cannot be empty.');
  const commentRef = doc(collection(db, 'comments'));
  const batch = writeBatch(db);
  batch.set(commentRef, {
    postId: params.postId,
    ...(params.parentCommentId ? { parentCommentId: params.parentCommentId } : {}),
    authorId: params.author.uid,
    authorName: params.author.displayName,
    authorUsername: params.author.username,
    ...(params.author.photoURL ? { authorPhotoURL: params.author.photoURL } : {}),
    content: clean,
    createdAt: serverTimestamp(),
  });
  batch.update(doc(db, 'posts', params.postId), {
    commentCount: increment(1),
    updatedAt: serverTimestamp(),
  });
  try {
    await batch.commit();
    if (params.postAuthorId !== params.author.uid) {
      await createNotification({
        recipientId: params.postAuthorId,
        actor: params.author,
        type: params.parentCommentId ? 'reply' : 'comment',
        targetId: params.postId,
        message: params.parentCommentId
          ? `${params.author.displayName} replied to a comment on your post.`
          : `${params.author.displayName} commented on your post.`,
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `comments/${commentRef.id}`);
  }
}

export async function sharePostToFeed(original: PostItem, actor: UserProfile) {
  const postRef = doc(collection(db, 'posts'));
  const batch = writeBatch(db);
  batch.set(postRef, {
    authorId: actor.uid,
    authorName: actor.displayName,
    authorUsername: actor.username,
    ...(actor.photoURL ? { authorPhotoURL: actor.photoURL } : {}),
    content: `Shared from @${original.authorUsername}: ${original.content}`.slice(0, BLUEPRINT_BOUNDS.POST_CONTENT_MAX),
    mediaUrls: original.mediaUrls.slice(0, BLUEPRINT_BOUNDS.POST_MAX_IMAGES),
    visibility: 'public',
    reactionCount: 0,
    commentCount: 0,
    shareCount: 0,
    sharedFromPostId: original.id,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.update(doc(db, 'posts', original.id), {
    shareCount: increment(1),
    updatedAt: serverTimestamp(),
  });
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `posts/${postRef.id}`);
  }
}

export async function toggleSavedPost(uid: string, postId: string, currentlySaved: boolean) {
  const saveId = `${uid}_${postId}`;
  const saveRef = doc(db, 'savedPosts', saveId);
  try {
    if (currentlySaved) {
      await deleteDoc(saveRef);
    } else {
      await setDoc(saveRef, {
        userId: uid,
        postId,
        createdAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `savedPosts/${saveId}`);
  }
}

// ============================================================================
// STORIES (24-HOUR EXPIRATION)
// ============================================================================

export function subscribeActiveStories(onData: (stories: StoryItem[]) => void) {
  const q = query(
    collection(db, 'stories'),
    where('expiresAt', '>', Timestamp.now()),
    orderBy('expiresAt', 'asc'),
    limit(40),
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            authorId: data.authorId,
            authorName: data.authorName,
            authorUsername: data.authorUsername,
            authorPhotoURL: data.authorPhotoURL,
            mediaUrl: data.mediaUrl,
            caption: data.caption,
            viewCount: data.viewCount ?? 0,
            expiresAt: tsToMs(data.expiresAt),
            createdAt: tsToMs(data.createdAt),
          };
        }),
      );
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'stories'),
  );
}

export async function publishStory(author: UserProfile, mediaUrl: string, caption?: string) {
  const storyRef = doc(collection(db, 'stories'));
  const expiresAt = Timestamp.fromMillis(Date.now() + 24 * 60 * 60 * 1000);
  try {
    await setDoc(storyRef, {
      authorId: author.uid,
      authorName: author.displayName,
      authorUsername: author.username,
      ...(author.photoURL ? { authorPhotoURL: author.photoURL } : {}),
      mediaUrl,
      ...(caption ? { caption: sanitizeText(caption, BLUEPRINT_BOUNDS.STORY_CAPTION_MAX) } : {}),
      viewCount: 0,
      expiresAt,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `stories/${storyRef.id}`);
  }
}

export async function recordStoryView(storyId: string, viewerId: string) {
  const viewRef = doc(db, 'stories', storyId, 'views', viewerId);
  try {
    const existing = await getDoc(viewRef);
    if (existing.exists()) return;
    const batch = writeBatch(db);
    batch.set(viewRef, {
      viewerId,
      viewedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'stories', storyId), {
      viewCount: increment(1),
    });
    await batch.commit();
  } catch {
    // Non-fatal if story expired concurrently
  }
}

export async function deleteStory(storyId: string) {
  try {
    await deleteDoc(doc(db, 'stories', storyId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `stories/${storyId}`);
  }
}

// ============================================================================
// FRIENDS, FOLLOWS & DISCOVERY
// ============================================================================

export async function fetchPublicUsers(limitCount = 40): Promise<UserProfile[]> {
  try {
    const q = query(collection(db, 'users'), where('privacyLevel', '==', 'public'), limit(limitCount));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: data.uid,
        displayName: data.displayName,
        username: data.username,
        photoURL: data.photoURL,
        coverURL: data.coverURL,
        bio: data.bio || '',
        friendsCount: data.friendsCount ?? 0,
        followersCount: data.followersCount ?? 0,
        followingCount: data.followingCount ?? 0,
        accountStatus: data.accountStatus || 'active',
        privacyLevel: data.privacyLevel || 'public',
        showOnlineStatus: data.showOnlineStatus ?? true,
        online: data.online ?? false,
        lastSeenAt: tsToMs(data.lastSeenAt),
        createdAt: tsToMs(data.createdAt),
        updatedAt: tsToMs(data.updatedAt),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'users');
  }
}

export function subscribeFriendships(uid: string, onData: (items: FriendshipItem[]) => void) {
  const q = query(collection(db, 'friendships'), where('users', 'array-contains', uid), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            users: data.users,
            requesterId: data.requesterId,
            recipientId: data.recipientId,
            status: data.status,
            createdAt: tsToMs(data.createdAt),
            updatedAt: tsToMs(data.updatedAt),
          };
        }),
      );
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'friendships'),
  );
}

export async function sendFriendRequest(actor: UserProfile, recipientId: string) {
  const pairId = getPairId(actor.uid, recipientId);
  const fRef = doc(db, 'friendships', pairId);
  const existing = await getDoc(fRef);
  if (existing.exists()) return;
  try {
    await setDoc(fRef, {
      users: actor.uid < recipientId ? [actor.uid, recipientId] : [recipientId, actor.uid],
      requesterId: actor.uid,
      recipientId,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await createNotification({
      recipientId,
      actor,
      type: 'friend_request',
      targetId: pairId,
      message: `${actor.displayName} sent you a friend request.`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `friendships/${pairId}`);
  }
}

export async function acceptFriendRequest(friendship: FriendshipItem, actor: UserProfile) {
  const fRef = doc(db, 'friendships', friendship.id);
  const batch = writeBatch(db);
  batch.update(fRef, { status: 'accepted', updatedAt: serverTimestamp() });
  batch.update(doc(db, 'users', friendship.requesterId), {
    friendsCount: increment(1),
    updatedAt: serverTimestamp(),
  });
  batch.update(doc(db, 'users', friendship.recipientId), {
    friendsCount: increment(1),
    updatedAt: serverTimestamp(),
  });
  try {
    await batch.commit();
    await createNotification({
      recipientId: friendship.requesterId,
      actor,
      type: 'friend_accepted',
      targetId: friendship.id,
      message: `${actor.displayName} accepted your friend request.`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `friendships/${friendship.id}`);
  }
}

export async function removeOrCancelFriendship(friendship: FriendshipItem) {
  const fRef = doc(db, 'friendships', friendship.id);
  const batch = writeBatch(db);
  batch.delete(fRef);
  if (friendship.status === 'accepted') {
    batch.update(doc(db, 'users', friendship.users[0]), {
      friendsCount: increment(-1),
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'users', friendship.users[1]), {
      friendsCount: increment(-1),
      updatedAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `friendships/${friendship.id}`);
  }
}

export function subscribeFollows(uid: string, onData: (items: FollowItem[]) => void) {
  const q = query(collection(db, 'follows'), where('followerId', '==', uid), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => ({
          id: d.id,
          followerId: d.data().followerId,
          followingId: d.data().followingId,
          createdAt: tsToMs(d.data().createdAt),
        })),
      );
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'follows'),
  );
}

export async function toggleFollowUser(followerId: string, followingId: string, currentlyFollowing: boolean) {
  const followId = `${followerId}_${followingId}`;
  const batch = writeBatch(db);
  if (currentlyFollowing) {
    batch.delete(doc(db, 'follows', followId));
    batch.update(doc(db, 'users', followerId), { followingCount: increment(-1), updatedAt: serverTimestamp() });
    batch.update(doc(db, 'users', followingId), { followersCount: increment(-1), updatedAt: serverTimestamp() });
  } else {
    batch.set(doc(db, 'follows', followId), {
      followerId,
      followingId,
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'users', followerId), { followingCount: increment(1), updatedAt: serverTimestamp() });
    batch.update(doc(db, 'users', followingId), { followersCount: increment(1), updatedAt: serverTimestamp() });
  }
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `follows/${followId}`);
  }
}

// ============================================================================
// REAL-TIME MESSENGER
// ============================================================================

export function subscribeConversations(uid: string, onData: (items: ConversationItem[]) => void) {
  const q = query(
    collection(db, 'conversations'),
    where('participantIds', 'array-contains', uid),
    orderBy('lastMessageAt', 'desc'),
    limit(50),
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            participantIds: data.participantIds,
            lastMessageText: data.lastMessageText,
            lastMessageType: data.lastMessageType,
            lastMessageSenderId: data.lastMessageSenderId,
            typingUid: data.typingUid,
            unreadCounts: data.unreadCounts || {},
            lastMessageAt: tsToMs(data.lastMessageAt),
            createdAt: tsToMs(data.createdAt),
            updatedAt: tsToMs(data.updatedAt),
          };
        }),
      );
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'conversations'),
  );
}

export async function ensureConversation(uidA: string, uidB: string): Promise<string> {
  const convId = getPairId(uidA, uidB);
  const convRef = doc(db, 'conversations', convId);
  try {
    const snap = await getDoc(convRef);
    if (!snap.exists()) {
      const sorted: [string, string] = uidA < uidB ? [uidA, uidB] : [uidB, uidA];
      await setDoc(convRef, {
        participantIds: sorted,
        lastMessageText: '',
        lastMessageType: 'text',
        lastMessageSenderId: '',
        unreadCounts: { [uidA]: 0, [uidB]: 0 },
        lastMessageAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return convId;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `conversations/${convId}`);
  }
}

export function subscribeConversationMessages(conversationId: string, onData: (msgs: MessageItem[]) => void) {
  const q = query(
    collection(db, 'conversations', conversationId, 'messages'),
    orderBy('createdAt', 'asc'),
    limit(150),
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            conversationId: data.conversationId,
            senderId: data.senderId,
            text: data.text,
            type: data.type,
            mediaUrl: data.mediaUrl,
            durationSec: data.durationSec,
            delivered: data.delivered ?? true,
            seen: data.seen ?? false,
            deleted: data.deleted ?? false,
            createdAt: tsToMs(data.createdAt),
            updatedAt: tsToMs(data.updatedAt),
          };
        }),
      );
    },
    (err) => handleFirestoreError(err, OperationType.LIST, `conversations/${conversationId}/messages`),
  );
}

export async function sendChatMessage(params: {
  conversationId: string;
  sender: UserProfile;
  recipientId: string;
  type: 'text' | 'image' | 'voice';
  text: string;
  mediaUrl?: string;
  durationSec?: number;
  currentUnreadForRecipient: number;
}) {
  const msgRef = doc(collection(db, 'conversations', params.conversationId, 'messages'));
  const cleanText = sanitizeText(params.text, BLUEPRINT_BOUNDS.MESSAGE_MAX);
  const preview =
    params.type === 'image' ? 'Sent a photo' : params.type === 'voice' ? 'Sent a voice message' : cleanText.slice(0, 120);

  const batch = writeBatch(db);
  batch.set(msgRef, {
    conversationId: params.conversationId,
    senderId: params.sender.uid,
    text: cleanText,
    type: params.type,
    ...(params.mediaUrl ? { mediaUrl: params.mediaUrl } : {}),
    ...(params.durationSec !== undefined ? { durationSec: params.durationSec } : {}),
    delivered: true,
    seen: false,
    deleted: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  batch.update(doc(db, 'conversations', params.conversationId), {
    lastMessageText: preview,
    lastMessageType: params.type,
    lastMessageSenderId: params.sender.uid,
    typingUid: '',
    [`unreadCounts.${params.recipientId}`]: params.currentUnreadForRecipient + 1,
    [`unreadCounts.${params.sender.uid}`]: 0,
    lastMessageAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    await createNotification({
      recipientId: params.recipientId,
      actor: params.sender,
      type: 'message',
      targetId: params.conversationId,
      message: `${params.sender.displayName}: ${preview}`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `conversations/${params.conversationId}/messages/${msgRef.id}`);
  }
}

export async function markMessagesSeen(conversationId: string, uid: string, unseenMessageIds: string[]) {
  if (unseenMessageIds.length === 0) return;
  const batch = writeBatch(db);
  batch.update(doc(db, 'conversations', conversationId), {
    [`unreadCounts.${uid}`]: 0,
    updatedAt: serverTimestamp(),
  });
  for (const msgId of unseenMessageIds.slice(0, 25)) {
    batch.update(doc(db, 'conversations', conversationId, 'messages', msgId), {
      delivered: true,
      seen: true,
      updatedAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
  } catch {
    // Silent if concurrent update
  }
}

export async function setConversationTyping(conversationId: string, typingUid: string) {
  try {
    await updateDoc(doc(db, 'conversations', conversationId), {
      typingUid,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Ignore transient typing updates
  }
}

export async function softDeleteMessage(conversationId: string, messageId: string) {
  try {
    await updateDoc(doc(db, 'conversations', conversationId, 'messages', messageId), {
      deleted: true,
      text: '',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `conversations/${conversationId}/messages/${messageId}`);
  }
}

// ============================================================================
// NOTIFICATIONS, SAFETY, REPORTS & ADMIN
// ============================================================================

export async function createNotification(params: {
  recipientId: string;
  actor: UserProfile;
  type: NotificationItem['type'];
  targetId?: string;
  message: string;
}) {
  if (params.recipientId === params.actor.uid) return;
  const nRef = doc(collection(db, 'notifications'));
  try {
    await setDoc(nRef, {
      recipientId: params.recipientId,
      actorId: params.actor.uid,
      actorName: params.actor.displayName,
      ...(params.actor.photoURL ? { actorPhotoURL: params.actor.photoURL } : {}),
      type: params.type,
      ...(params.targetId ? { targetId: params.targetId } : {}),
      message: sanitizeText(params.message, 300),
      read: false,
      createdAt: serverTimestamp(),
    });
  } catch {
    // Do not break user flow on notification dispatch
  }
}

export function subscribeNotifications(uid: string, onData: (items: NotificationItem[]) => void) {
  const q = query(
    collection(db, 'notifications'),
    where('recipientId', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(40),
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            recipientId: data.recipientId,
            actorId: data.actorId,
            actorName: data.actorName,
            actorPhotoURL: data.actorPhotoURL,
            type: data.type,
            targetId: data.targetId,
            message: data.message,
            read: data.read ?? false,
            createdAt: tsToMs(data.createdAt),
          };
        }),
      );
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'notifications'),
  );
}

export async function markNotificationsRead(notificationIds: string[]) {
  if (notificationIds.length === 0) return;
  const batch = writeBatch(db);
  for (const id of notificationIds.slice(0, 30)) {
    batch.update(doc(db, 'notifications', id), { read: true });
  }
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, 'notifications');
  }
}

export function subscribeBlocks(uid: string, onData: (items: BlockItem[]) => void) {
  const q = query(collection(db, 'blocks'), where('blockerId', '==', uid), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      onData(
        snap.docs.map((d) => ({
          id: d.id,
          blockerId: d.data().blockerId,
          blockedId: d.data().blockedId,
          createdAt: tsToMs(d.data().createdAt),
        })),
      );
    },
    (err) => handleFirestoreError(err, OperationType.LIST, 'blocks'),
  );
}

export async function blockUserAccount(blockerId: string, blockedId: string) {
  const blockId = `${blockerId}_${blockedId}`;
  try {
    await setDoc(doc(db, 'blocks', blockId), {
      blockerId,
      blockedId,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `blocks/${blockId}`);
  }
}

export async function unblockUserAccount(blockerId: string, blockedId: string) {
  const blockId = `${blockerId}_${blockedId}`;
  try {
    await deleteDoc(doc(db, 'blocks', blockId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `blocks/${blockId}`);
  }
}

export async function submitModerationReport(params: {
  reporterId: string;
  targetType: 'post' | 'user' | 'message';
  targetId: string;
  reason: string;
  details?: string;
}) {
  const rRef = doc(collection(db, 'reports'));
  try {
    await setDoc(rRef, {
      reporterId: params.reporterId,
      targetType: params.targetType,
      targetId: params.targetId,
      reason: sanitizeText(params.reason, 120),
      ...(params.details ? { details: sanitizeText(params.details, 1000) } : {}),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `reports/${rRef.id}`);
  }
}

export async function fetchAnnouncements(): Promise<AnnouncementItem[]> {
  try {
    const q = query(collection(db, 'announcements'), orderBy('createdAt', 'desc'), limit(10));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      authorId: d.data().authorId,
      title: d.data().title,
      body: d.data().body,
      priority: d.data().priority,
      createdAt: tsToMs(d.data().createdAt),
    }));
  } catch {
    return [];
  }
}

export async function fetchAdminDashboardData() {
  try {
    const [usersCountSnap, postsCountSnap, usersSnap, reportsSnap, logsSnap] = await Promise.all([
      getCountFromServer(collection(db, 'users')),
      getCountFromServer(collection(db, 'posts')),
      getDocs(query(collection(db, 'users'), limit(50))),
      getDocs(query(collection(db, 'reports'), orderBy('createdAt', 'desc'), limit(50))),
      getDocs(query(collection(db, 'adminLogs'), orderBy('createdAt', 'desc'), limit(30))),
    ]);

    const users: UserProfile[] = usersSnap.docs.map((d) => {
      const data = d.data();
      return {
        uid: data.uid,
        displayName: data.displayName,
        username: data.username,
        photoURL: data.photoURL,
        coverURL: data.coverURL,
        bio: data.bio || '',
        friendsCount: data.friendsCount ?? 0,
        followersCount: data.followersCount ?? 0,
        followingCount: data.followingCount ?? 0,
        accountStatus: data.accountStatus || 'active',
        privacyLevel: data.privacyLevel || 'public',
        showOnlineStatus: data.showOnlineStatus ?? true,
        online: data.online ?? false,
        lastSeenAt: tsToMs(data.lastSeenAt),
        createdAt: tsToMs(data.createdAt),
        updatedAt: tsToMs(data.updatedAt),
      };
    });

    const reports: ReportItem[] = reportsSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        reporterId: data.reporterId,
        targetType: data.targetType,
        targetId: data.targetId,
        reason: data.reason,
        details: data.details,
        status: data.status,
        createdAt: tsToMs(data.createdAt),
        updatedAt: tsToMs(data.updatedAt),
      };
    });

    const logs: AdminLogItem[] = logsSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        adminId: data.adminId,
        action: data.action,
        targetType: data.targetType,
        targetId: data.targetId,
        reason: data.reason,
        createdAt: tsToMs(data.createdAt),
      };
    });

    return {
      totalUsers: usersCountSnap.data().count,
      activeUsers: users.filter((u) => u.accountStatus === 'active').length,
      totalPosts: postsCountSnap.data().count,
      totalMessages: 0,
      users,
      reports,
      logs,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'adminLogs');
  }
}

export async function adminModerateUser(adminId: string, targetUid: string, accountStatus: 'active' | 'suspended' | 'banned') {
  const batch = writeBatch(db);
  batch.update(doc(db, 'users', targetUid), { accountStatus, updatedAt: serverTimestamp() });
  const logRef = doc(collection(db, 'adminLogs'));
  batch.set(logRef, {
    adminId,
    action: `user_status_${accountStatus}`,
    targetType: 'user',
    targetId: targetUid,
    createdAt: serverTimestamp(),
  });
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${targetUid}`);
  }
}

export async function adminModerateReport(
  adminId: string,
  report: ReportItem,
  status: 'dismissed' | 'actioned',
  removeTargetPost = false,
) {
  const batch = writeBatch(db);
  batch.update(doc(db, 'reports', report.id), { status, updatedAt: serverTimestamp() });
  if (removeTargetPost && report.targetType === 'post') {
    batch.delete(doc(db, 'posts', report.targetId));
  }
  const logRef = doc(collection(db, 'adminLogs'));
  batch.set(logRef, {
    adminId,
    action: removeTargetPost ? 'remove_reported_post' : `report_${status}`,
    targetType: 'report',
    targetId: report.id,
    createdAt: serverTimestamp(),
  });
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `reports/${report.id}`);
  }
}

export async function adminPublishAnnouncement(adminId: string, title: string, body: string, priority: 'normal' | 'important') {
  const aRef = doc(collection(db, 'announcements'));
  const logRef = doc(collection(db, 'adminLogs'));
  const batch = writeBatch(db);
  batch.set(aRef, {
    authorId: adminId,
    title: sanitizeText(title, 140),
    body: sanitizeText(body, 2000),
    priority,
    createdAt: serverTimestamp(),
  });
  batch.set(logRef, {
    adminId,
    action: 'publish_announcement',
    targetType: 'announcement',
    targetId: aRef.id,
    createdAt: serverTimestamp(),
  });
  try {
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `announcements/${aRef.id}`);
  }
}

export type { ThemeMode };
