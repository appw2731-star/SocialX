import React, { useState } from 'react';
import { ImagePlus, Globe, Lock, Users, X } from 'lucide-react';
import { PostVisibility, UserProfile } from '../types/social';
import { Translations } from '../i18n/translations';
import { Avatar } from './Avatar';
import { BLUEPRINT_BOUNDS, checkSpamContent } from '../utils/validation';

interface PostComposerProps {
  t: Translations;
  currentUser: UserProfile;
  onPublish: (params: { content: string; files: File[]; visibility: PostVisibility }) => Promise<void>;
  autoFocus?: boolean;
}

export const PostComposer: React.FC<PostComposerProps> = ({ t, currentUser, onPublish, autoFocus = false }) => {
  const [content, setContent] = useState('');
  const [visibility, setVisibility] = useState<PostVisibility>(currentUser.privacyLevel || 'public');
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const incoming = Array.from(e.target.files || []).slice(0, BLUEPRINT_BOUNDS.POST_MAX_IMAGES - files.length);
    if (incoming.length === 0) return;
    setFiles((prev) => [...prev, ...incoming]);
    for (const file of incoming) {
      const reader = new FileReader();
      reader.onload = () => setPreviews((prev) => [...prev, String(reader.result)]);
      reader.readAsDataURL(file);
    }
  };

  const removeImage = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
    setPreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!content.trim() && files.length === 0) return;
    const spamCheck = checkSpamContent(content);
    if (!spamCheck.ok) {
      setError(spamCheck.reason || 'Content rejected.');
      return;
    }
    setBusy(true);
    try {
      await onPublish({ content, files, visibility });
      setContent('');
      setFiles([]);
      setPreviews([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to publish post.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] p-4 sm:p-5 space-y-4 shadow-sm"
    >
      <div className="flex items-start gap-3">
        <Avatar src={currentUser.photoURL} name={currentUser.displayName} size="md" />
        <div className="flex-1 space-y-3">
          <label htmlFor="post-composer-input" className="sr-only">
            {t.feed.whatsOnMind}
          </label>
          <textarea
            id="post-composer-input"
            rows={3}
            autoFocus={autoFocus}
            maxLength={BLUEPRINT_BOUNDS.POST_CONTENT_MAX}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={t.feed.whatsOnMind}
            className="w-full resize-none rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
          />

          {previews.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {previews.map((src, idx) => (
                <div key={idx} className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 aspect-video bg-black">
                  <img src={src} alt={`Upload preview ${idx + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    aria-label={`Remove image ${idx + 1}`}
                    className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {error && (
            <p role="alert" className="text-xs text-rose-500">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium cursor-pointer hover:border-violet-500/50 transition-colors whitespace-nowrap shrink-0">
                <ImagePlus className="w-4 h-4 text-violet-500 shrink-0" />
                <span>{t.feed.addPhotos}</span>
                <input type="file" accept="image/*" multiple onChange={handleFiles} className="sr-only" />
              </label>

              <div className="relative inline-flex items-center">
                {visibility === 'public' && <Globe className="w-3.5 h-3.5 text-blue-500 absolute left-2.5 pointer-events-none" />}
                {visibility === 'friends' && <Users className="w-3.5 h-3.5 text-violet-500 absolute left-2.5 pointer-events-none" />}
                {visibility === 'private' && <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />}
                <select
                  aria-label="Post visibility"
                  value={visibility}
                  onChange={(e) => setVisibility(e.target.value as PostVisibility)}
                  className="pl-8 pr-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium"
                >
                  <option value="public" className="bg-white dark:bg-[#0c0f18]">
                    {t.feed.visibilityPublic}
                  </option>
                  <option value="friends" className="bg-white dark:bg-[#0c0f18]">
                    {t.feed.visibilityFriends}
                  </option>
                  <option value="private" className="bg-white dark:bg-[#0c0f18]">
                    {t.feed.visibilityPrivate}
                  </option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy || (!content.trim() && files.length === 0)}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-xs font-semibold hover:opacity-95 disabled:opacity-50 transition-opacity whitespace-nowrap"
            >
              {busy ? t.feed.publishing : t.feed.publishPost}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};
