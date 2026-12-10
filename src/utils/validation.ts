export const BLUEPRINT_BOUNDS = {
  DISPLAY_NAME_MAX: 80,
  USERNAME_MIN: 3,
  USERNAME_MAX: 30,
  USERNAME_REGEX: /^[a-z0-9_.]+$/,
  BIO_MAX: 280,
  POST_CONTENT_MAX: 5000,
  POST_MAX_IMAGES: 6,
  COMMENT_MAX: 1500,
  MESSAGE_MAX: 4000,
  STORY_CAPTION_MAX: 240,
  MIN_AGE_YEARS: 13,
} as const;

export function normalizeUsername(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9_.]/g, '')
    .slice(0, BLUEPRINT_BOUNDS.USERNAME_MAX);
}

export function validateUsername(username: string): { valid: boolean; reason?: string } {
  const clean = username.trim().toLowerCase();
  if (clean.length < BLUEPRINT_BOUNDS.USERNAME_MIN) {
    return { valid: false, reason: 'Username must be at least 3 characters.' };
  }
  if (clean.length > BLUEPRINT_BOUNDS.USERNAME_MAX) {
    return { valid: false, reason: 'Username must be 30 characters or fewer.' };
  }
  if (!BLUEPRINT_BOUNDS.USERNAME_REGEX.test(clean)) {
    return { valid: false, reason: 'Username may only contain lowercase letters, numbers, underscores, and dots.' };
  }
  return { valid: true };
}

export function validateBirthYear(birthYear: number, currentYear = new Date().getFullYear()): { valid: boolean; reason?: string } {
  if (!Number.isInteger(birthYear) || birthYear < 1900 || birthYear > currentYear) {
    return { valid: false, reason: 'Enter a valid birth year.' };
  }
  if (currentYear - birthYear < BLUEPRINT_BOUNDS.MIN_AGE_YEARS) {
    return { valid: false, reason: 'You must be at least 13 years old to join SocialX.' };
  }
  return { valid: true };
}

export function getPairId(uidA: string, uidB: string): string {
  return uidA < uidB ? `${uidA}_${uidB}` : `${uidB}_${uidA}`;
}

export function extractMentions(text: string): string[] {
  const matches = text.match(/@([a-z0-9_.]{3,30})/gi) ?? [];
  const unique = new Set<string>();
  for (const m of matches) {
    unique.add(m.slice(1).toLowerCase());
  }
  return Array.from(unique).slice(0, 10);
}

const SPAM_PATTERNS = [
  /(.)\1{14,}/i,
  /(https?:\/\/\S+.*){5,}/i,
];

export function checkSpamContent(text: string): { ok: boolean; reason?: string } {
  const trimmed = text.trim();
  if (trimmed.length > BLUEPRINT_BOUNDS.POST_CONTENT_MAX) {
    return { ok: false, reason: 'Content exceeds 5,000 character limit.' };
  }
  for (const pattern of SPAM_PATTERNS) {
    if (pattern.test(trimmed)) {
      return { ok: false, reason: 'Content flagged by spam protection.' };
    }
  }
  return { ok: true };
}

export class ClientRateLimiter {
  private timestamps: Map<string, number[]> = new Map();

  allow(actionKey: string, maxActions: number, windowMs: number, now = Date.now()): boolean {
    const existing = this.timestamps.get(actionKey) ?? [];
    const recent = existing.filter((t) => now - t < windowMs);
    if (recent.length >= maxActions) {
      this.timestamps.set(actionKey, recent);
      return false;
    }
    recent.push(now);
    this.timestamps.set(actionKey, recent);
    return true;
  }
}

export function sanitizeText(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function formatRelativeTime(timestampMs: number, lang: 'en' | 'bn', now = Date.now()): string {
  const diffSec = Math.max(0, Math.floor((now - timestampMs) / 1000));
  if (diffSec < 60) return lang === 'bn' ? 'এইমাত্র' : 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return lang === 'bn' ? `${diffMin} মিঃ আগে` : `${diffMin}m ago`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return lang === 'bn' ? `${diffHour} ঘঃ আগে` : `${diffHour}h ago`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return lang === 'bn' ? `${diffDay} দিন আগে` : `${diffDay}d ago`;
  return new Date(timestampMs).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function isStoryActive(expiresAtMs: number, now = Date.now()): boolean {
  return expiresAtMs > now;
}
