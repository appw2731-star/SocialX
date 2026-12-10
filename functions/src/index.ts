import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { onCall, HttpsError } from 'firebase-functions/v2/https';
import * as admin from 'firebase-admin';

admin.initializeApp();

const db = admin.firestore();
const messaging = admin.messaging();

/**
 * Send push notification via FCM whenever a notification document is created.
 */
export const sendNotificationPush = onDocumentCreated('notifications/{notificationId}', async (event) => {
  const snap = event.data;
  if (!snap) return;

  const data = snap.data();
  const recipientId = data.recipientId as string;
  if (!recipientId) return;

  const privateDoc = await db.doc(`users/${recipientId}/private/info`).get();
  if (!privateDoc.exists) return;

  const privateData = privateDoc.data();
  if (!privateData?.pushNotifications || !privateData?.fcmToken) return;

  await messaging.send({
    token: privateData.fcmToken,
    notification: {
      title: data.actorName ? `${data.actorName} · SocialX` : 'SocialX',
      body: String(data.message || 'New activity on SocialX'),
    },
    data: {
      type: String(data.type || 'notification'),
      targetId: String(data.targetId || ''),
    },
  });
});

/**
 * Scheduled 24-hour story expiration cleanup (runs every 60 minutes).
 */
export const cleanupExpiredStories = onSchedule('every 60 minutes', async () => {
  const now = admin.firestore.Timestamp.now();
  const expiredSnap = await db.collection('stories').where('expiresAt', '<=', now).limit(200).get();
  if (expiredSnap.empty) return;

  const batch = db.batch();
  expiredSnap.docs.forEach((docSnap) => {
    batch.delete(docSnap.ref);
  });
  await batch.commit();
});

/**
 * Admin-only callable function to grant/revoke Firebase custom claims and moderate accounts.
 */
export const setAdminRole = onCall(async (request) => {
  if (!request.auth || !request.auth.token.email_verified) {
    throw new HttpsError('unauthenticated', 'Verified authentication required.');
  }

  const callerAdminDoc = await db.doc(`admins/${request.auth.uid}`).get();
  const isSuperAdmin = request.auth.token.email === 'webrokib@gmail.com';
  if (!callerAdminDoc.exists && !isSuperAdmin && request.auth.token.admin !== true) {
    throw new HttpsError('permission-denied', 'Administrator privileges required.');
  }

  const { targetUid, grant } = request.data as { targetUid?: string; grant?: boolean };
  if (!targetUid || typeof targetUid !== 'string') {
    throw new HttpsError('invalid-argument', 'Valid targetUid is required.');
  }

  await admin.auth().setCustomUserClaims(targetUid, { admin: Boolean(grant) });
  if (grant) {
    await db.doc(`admins/${targetUid}`).set({
      uid: targetUid,
      grantedBy: request.auth.uid,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
  } else {
    await db.doc(`admins/${targetUid}`).delete();
  }

  await db.collection('adminLogs').add({
    adminId: request.auth.uid,
    action: grant ? 'grant_admin' : 'revoke_admin',
    targetType: 'user',
    targetId: targetUid,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  return { success: true };
});
