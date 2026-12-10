# SocialX Security Specification & Payload-First Verification

## 1. Data Invariants
1. **Identity Integrity**: Every user-authored document (`posts`, `comments`, `reactions`, `savedPosts`, `stories`, `reports`, `blocks`, `follows`, `messages`) must bind its author/sender/owner UID strictly to `request.auth.uid` on creation and preserve immutability on update.
2. **PII Isolation**: User emails, birth years, notification preferences, and FCM tokens reside exclusively in `/users/{userId}/private/{docId}` and are readable/writable only by the owning user or an authorized administrator.
3. **Zero Self-Privilege Escalation**: Normal users cannot create or modify `/admins/{userId}` or alter `accountStatus` (`active`, `suspended`, `banned`) on `/users/{userId}`.
4. **Master Gate for Private Conversations**: Messages under `/conversations/{conversationId}/messages/{messageId}` are strictly gated by `request.auth.uid in get(/databases/$(database)/documents/conversations/$(conversationId)).data.participantIds`. Private conversations are never publicly listable.
5. **Anti-Duplicate Interactions**: Reactions use deterministic `${postId}_${userId}` IDs, friendships use sorted `${minUid}_${maxUid}` IDs, follows use `${followerId}_${followingId}`, and usernames use lowercase `/usernames/{username}` reservation documents.
6. **Temporal Integrity & Bounds**: Server timestamps (`request.time`) are mandatory on `createdAt` and `updatedAt`. All string and array fields enforce strict upper size bounds.

## 2. The "Dirty Dozen" Malicious Payloads (All Must Fail with `PERMISSION_DENIED`)
1. **Shadow Field Injection on User Profile**: Creating `/users/u1` with `{ ..., isAdmin: true }` -> Blocked by `keys().hasOnly(...)`.
2. **Self-Assigned Admin Document**: Writing `/admins/u1` as non-admin `u1` -> Blocked by `isAdmin()`.
3. **Identity Spoofing on Post**: Creating `/posts/p1` as `u1` with `{ authorId: "u2", ... }` -> Blocked by `data.authorId == request.auth.uid`.
4. **PII Snooping**: Reading `/users/u2/private/info` as authenticated user `u1` -> Blocked by `isOwner(userId) || isAdmin()`.
5. **Private Conversation Leak**: Listing `/conversations` without `participantIds` containing `request.auth.uid` -> Blocked by `allow list`.
6. **Unauthorized Message Injection**: Creating `/conversations/u2_u3/messages/m1` as `u1` -> Blocked by Master Gate `get()` on parent conversation.
7. **Post Counter Tampering**: Updating `/posts/p1` with `{ reactionCount: 99999 }` -> Blocked by `math.abs(incoming().reactionCount - existing().reactionCount) <= 1`.
8. **Immutable Field Mutation**: Updating `/posts/p1` changing `authorId` or `createdAt` -> Blocked by immutability checks.
9. **Resource Exhaustion / ID Poisoning**: Creating `/posts/<2000-char-id>` or `content` > 5000 chars -> Blocked by `isValidId()` and `.size()` limits.
10. **Duplicate Reaction Bypass**: Creating `/reactions/custom_id` where ID != `${postId}_${uid}` -> Blocked by deterministic ID check.
11. **Unverified Email Spoofing**: Writing protected documents when `request.auth.token.email_verified == false` -> Blocked by `isVerified()`.
12. **Client Timestamp Forgery**: Creating `/posts/p1` with a backdated `createdAt` instead of `request.time` -> Blocked by `data.createdAt == request.time`.
