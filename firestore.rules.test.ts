import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rulesContent = fs.readFileSync('firestore.rules', 'utf8');

test('firestore.rules includes rules_version 2 and default deny catch-all', () => {
  assert.match(rulesContent, /rules_version = '2';/);
  assert.match(rulesContent, /match \/\{document=\*\*\} \{\s*allow read, write: if false;/);
});

test('firestore.rules enforces PII isolation and admin verification', () => {
  assert.match(rulesContent, /match \/private\/\{docId\}/);
  assert.match(rulesContent, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesContent, /function isAdmin\(\)/);
});

test('firestore.rules covers all blueprint collections and validation helpers', () => {
  const requiredMatches = [
    'match /users/{userId}',
    'match /usernames/{username}',
    'match /posts/{postId}',
    'match /comments/{commentId}',
    'match /reactions/{reactionId}',
    'match /savedPosts/{saveId}',
    'match /friendships/{friendshipId}',
    'match /follows/{followId}',
    'match /conversations/{conversationId}',
    'match /messages/{messageId}',
    'match /stories/{storyId}',
    'match /notifications/{notificationId}',
    'match /reports/{reportId}',
    'match /blocks/{blockId}',
    'match /announcements/{announcementId}',
    'match /adminLogs/{logId}',
    'match /admins/{userId}',
  ];

  for (const matcher of requiredMatches) {
    assert.ok(rulesContent.includes(matcher), `Missing rule block: ${matcher}`);
  }
});
