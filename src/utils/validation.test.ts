import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ClientRateLimiter,
  checkSpamContent,
  extractMentions,
  formatRelativeTime,
  getPairId,
  isStoryActive,
  normalizeUsername,
  validateBirthYear,
  validateUsername,
} from './validation';

test('normalizeUsername and validateUsername enforce lowercase blueprint rules', () => {
  assert.equal(normalizeUsername(' @Maya.Rahman! '), 'maya.rahman');
  assert.equal(validateUsername('maya_rahman').valid, true);
  assert.equal(validateUsername('ab').valid, false);
  assert.equal(validateUsername('invalid-name').valid, false);
});

test('validateBirthYear enforces minimum age of 13', () => {
  assert.equal(validateBirthYear(2005, 2026).valid, true);
  assert.equal(validateBirthYear(2013, 2026).valid, true);
  assert.equal(validateBirthYear(2016, 2026).valid, false);
});

test('getPairId generates deterministic sorted pair key regardless of order', () => {
  assert.equal(getPairId('userB', 'userA'), 'userA_userB');
  assert.equal(getPairId('userA', 'userB'), 'userA_userB');
});

test('extractMentions extracts unique lowercase usernames', () => {
  assert.deepEqual(extractMentions('Hello @Rafi_Dev and @maya.ux! Also @rafi_dev'), ['rafi_dev', 'maya.ux']);
});

test('checkSpamContent flags excessive repeated characters and link flooding', () => {
  assert.equal(checkSpamContent('Launching SocialX v1 tonight!').ok, true);
  assert.equal(checkSpamContent('aaaaaaaaaaaaaaaaaaaa').ok, false);
});

test('ClientRateLimiter blocks bursts above threshold within window', () => {
  const limiter = new ClientRateLimiter();
  assert.equal(limiter.allow('post', 2, 10_000, 1000), true);
  assert.equal(limiter.allow('post', 2, 10_000, 2000), true);
  assert.equal(limiter.allow('post', 2, 10_000, 3000), false);
  assert.equal(limiter.allow('post', 2, 10_000, 12000), true);
});

test('isStoryActive and formatRelativeTime behave deterministically', () => {
  assert.equal(isStoryActive(2000, 1000), true);
  assert.equal(isStoryActive(1000, 2000), false);
  assert.equal(formatRelativeTime(1000, 'en', 30_000), 'Just now');
  assert.equal(formatRelativeTime(0, 'bn', 120_000), '2 মিঃ আগে');
});
