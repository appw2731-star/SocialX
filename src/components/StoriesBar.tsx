import React, { useState } from 'react';
import { Eye, Plus, Trash2, Upload, X } from 'lucide-react';
import { Language, StoryItem, UserProfile } from '../types/social';
import { Translations } from '../i18n/translations';
import { Avatar } from './Avatar';
import { formatRelativeTime } from '../utils/validation';

interface StoriesBarProps {
  t: Translations;
  lang: Language;
  currentUser: UserProfile;
  stories: StoryItem[];
  onPublishStory: (file: File, caption: string) => Promise<void>;
  onViewStory: (story: StoryItem) => void;
  onDeleteStory: (storyId: string) => Promise<void>;
}

export const StoriesBar: React.FC<StoriesBarProps> = ({
  t,
  lang,
  currentUser,
  stories,
  onPublishStory,
  onViewStory,
  onDeleteStory,
}) => {
  const [creating, setCreating] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [busy, setBusy] = useState(false);
  const [activeStory, setActiveStory] = useState<StoryItem | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => setPreviewUrl(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;
    setBusy(true);
    try {
      await onPublishStory(selectedFile, caption);
      setCreating(false);
      setSelectedFile(null);
      setPreviewUrl(null);
      setCaption('');
    } finally {
      setBusy(false);
    }
  };

  const openStory = (story: StoryItem) => {
    setActiveStory(story);
    onViewStory(story);
  };

  return (
    <section aria-label={t.stories.title} className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-slate-600 dark:text-slate-400">{t.stories.title}</h2>
        <span className="text-xs text-slate-500 dark:text-slate-500">{t.stories.expiresIn24h}</span>
      </div>

      <div className="flex items-stretch gap-3 overflow-x-auto pb-2">
        {/* Add Story Card */}
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="w-28 h-44 shrink-0 rounded-2xl border border-dashed border-violet-500/40 bg-white dark:bg-[#0c0f18] hover:border-violet-500 transition-colors flex flex-col items-center justify-center gap-2.5 p-3 card-3d"
        >
          <span className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-600 to-blue-600 text-white flex items-center justify-center shadow-lg shadow-violet-900/25">
            <Plus className="w-5 h-5" />
          </span>
          <span className="text-xs font-medium text-center">{t.stories.addStory}</span>
        </button>

        {stories.map((story) => (
          <button
            key={story.id}
            type="button"
            onClick={() => openStory(story)}
            className="relative w-28 h-44 shrink-0 rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-900 text-left group card-3d"
          >
            <img
              src={story.mediaUrl}
              alt={`${story.authorName} story`}
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/30" />
            <div className="relative z-10 h-full p-2.5 flex flex-col justify-between">
              <div className="ring-2 ring-violet-500 rounded-full w-fit">
                <Avatar src={story.authorPhotoURL} name={story.authorName} size="xs" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white truncate">{story.authorName}</p>
                <p className="text-[11px] text-slate-300 font-mono-tabular">
                  {story.viewCount} {t.stories.views}
                </p>
              </div>
            </div>
          </button>
        ))}

        {stories.length === 0 && (
          <div className="flex items-center px-4 text-xs text-slate-500 dark:text-slate-400">
            {t.stories.noStories}
          </div>
        )}
      </div>

      {/* Create Story Modal */}
      {creating && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <dialog
            open
            aria-label={t.stories.addStory}
            className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] text-slate-900 dark:text-slate-100 p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">{t.stories.addStory}</h3>
              <button
                type="button"
                onClick={() => setCreating(false)}
                aria-label={t.common.close}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <label className="block rounded-2xl border border-dashed border-slate-300 dark:border-white/15 bg-slate-50 dark:bg-white/5 p-4 text-center cursor-pointer hover:border-violet-500 transition-colors">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Story preview"
                    className="max-h-64 mx-auto rounded-xl object-contain"
                  />
                ) : (
                  <div className="py-8 flex flex-col items-center gap-2 text-slate-500 dark:text-slate-400">
                    <Upload className="w-6 h-6 text-violet-500" />
                    <span className="text-xs font-medium">{t.feed.addPhotos}</span>
                  </div>
                )}
                <input type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
              </label>

              <div>
                <label htmlFor="story-caption" className="sr-only">
                  {t.stories.captionPlaceholder}
                </label>
                <input
                  id="story-caption"
                  type="text"
                  maxLength={240}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder={t.stories.captionPlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreating(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-sm font-medium"
                >
                  {t.feed.cancel}
                </button>
                <button
                  type="submit"
                  disabled={!selectedFile || busy}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-sm font-semibold disabled:opacity-50"
                >
                  {t.stories.publishStory}
                </button>
              </div>
            </form>
          </dialog>
        </div>
      )}

      {/* Story Viewer Modal */}
      {activeStory && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <dialog
            open
            aria-label={`${activeStory.authorName} story`}
            className="relative w-full max-w-md rounded-3xl overflow-hidden border border-white/15 bg-[#070912] text-white shadow-2xl"
          >
            <div className="h-1 bg-white/20">
              <div className="h-full w-full bg-gradient-to-r from-violet-500 to-blue-500" />
            </div>

            <div className="p-4 flex items-center justify-between bg-gradient-to-b from-black/70 to-transparent">
              <div className="flex items-center gap-2.5 min-w-0">
                <Avatar src={activeStory.authorPhotoURL} name={activeStory.authorName} size="sm" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{activeStory.authorName}</p>
                  <p className="text-xs text-slate-300">{formatRelativeTime(activeStory.createdAt, lang)}</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {activeStory.authorId === currentUser.uid && (
                  <button
                    type="button"
                    onClick={async () => {
                      await onDeleteStory(activeStory.id);
                      setActiveStory(null);
                    }}
                    aria-label={t.stories.deleteStory}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-white/10 text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveStory(null)}
                  aria-label={t.common.close}
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <img
              src={activeStory.mediaUrl}
              alt={activeStory.caption || activeStory.authorName}
              referrerPolicy="no-referrer"
              className="w-full max-h-[65vh] object-contain bg-black"
            />

            <div className="p-4 space-y-2 bg-gradient-to-t from-black/80 to-transparent">
              {activeStory.caption && <p className="text-sm text-slate-100">{activeStory.caption}</p>}
              <div className="flex items-center gap-2 text-xs text-slate-300 font-mono-tabular">
                <Eye className="w-3.5 h-3.5" />
                <span>
                  {activeStory.viewCount} {t.stories.views}
                </span>
              </div>
            </div>
          </dialog>
        </div>
      )}
    </section>
  );
};
