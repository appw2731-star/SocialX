import React, { useState } from 'react';
import { Globe, LogOut, Moon, Smartphone, Sun, Trash2, User } from 'lucide-react';
import { BlockItem, Language, PostVisibility, ThemeMode, UserPrivateInfo, UserProfile } from '../types/social';
import { Translations } from '../i18n/translations';

interface SettingsViewProps {
  t: Translations;
  lang: Language;
  theme: ThemeMode;
  currentUser: UserProfile;
  privateInfo: UserPrivateInfo;
  blocks: BlockItem[];
  usersById: Record<string, UserProfile>;
  onChangeLanguage: (lang: Language) => void;
  onToggleTheme: () => void;
  onUpdatePrivacy: (privacyLevel: PostVisibility, showOnlineStatus: boolean) => Promise<void>;
  onUpdateNotificationPrefs: (push: boolean, email: boolean) => Promise<void>;
  onUnblock: (blockedId: string) => Promise<void>;
  onGoToProfile: () => void;
  onLogout: () => Promise<void>;
  onDeleteAccount: () => Promise<void>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  t,
  lang,
  theme,
  currentUser,
  privateInfo,
  blocks,
  usersById,
  onChangeLanguage,
  onToggleTheme,
  onUpdatePrivacy,
  onUpdateNotificationPrefs,
  onUnblock,
  onGoToProfile,
  onLogout,
  onDeleteAccount,
}) => {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t.settings.title}</h1>

      {/* Account */}
      <section className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] p-5 space-y-4">
        <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400">{t.settings.accountSection}</h2>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">{currentUser.displayName}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              @{currentUser.username} · {privateInfo.email}
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToProfile}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-semibold flex items-center gap-1.5 hover:border-violet-500/40"
          >
            <User className="w-3.5 h-3.5" />
            <span>{t.profile.editProfile}</span>
          </button>
        </div>
      </section>

      {/* Appearance & Language */}
      <section className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] p-5 space-y-4">
        <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400">{t.settings.appearanceSection}</h2>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-medium flex items-center gap-2">
            <Globe className="w-4 h-4 text-violet-500" />
            <span>{t.settings.languageLabel}</span>
          </span>
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-white/5">
            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                lang === 'en' ? 'bg-white dark:bg-[#151a2a] shadow-sm' : 'text-slate-500'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage('bn')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                lang === 'bn' ? 'bg-white dark:bg-[#151a2a] shadow-sm' : 'text-slate-500'
              }`}
            >
              বাংলা
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-white/10">
          <span className="text-sm font-medium flex items-center gap-2">
            {theme === 'dark' ? <Moon className="w-4 h-4 text-blue-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
            <span>{t.settings.themeLabel}</span>
          </span>
          <button
            type="button"
            onClick={onToggleTheme}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-semibold hover:border-violet-500/40"
          >
            {theme === 'dark' ? t.settings.lightMode : t.settings.darkMode}
          </button>
        </div>
      </section>

      {/* Privacy & Notifications */}
      <section className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] p-5 space-y-4">
        <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400">{t.settings.privacySection}</h2>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label htmlFor="settings-privacy" className="text-sm font-medium">
            {t.profile.privacyLabel}
          </label>
          <select
            id="settings-privacy"
            value={currentUser.privacyLevel}
            onChange={(e) => void onUpdatePrivacy(e.target.value as PostVisibility, currentUser.showOnlineStatus)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium"
          >
            <option value="public" className="bg-white dark:bg-[#0c0f18]">{t.feed.visibilityPublic}</option>
            <option value="friends" className="bg-white dark:bg-[#0c0f18]">{t.feed.visibilityFriends}</option>
            <option value="private" className="bg-white dark:bg-[#0c0f18]">{t.feed.visibilityPrivate}</option>
          </select>
        </div>

        <label className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-white/10 cursor-pointer">
          <span className="text-sm font-medium">{t.settings.showOnlineLabel}</span>
          <input
            type="checkbox"
            checked={currentUser.showOnlineStatus}
            onChange={(e) => void onUpdatePrivacy(currentUser.privacyLevel, e.target.checked)}
            className="w-4 h-4 rounded text-violet-600"
          />
        </label>

        <label className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-white/10 cursor-pointer">
          <span className="text-sm font-medium">{t.settings.pushNotifLabel}</span>
          <input
            type="checkbox"
            checked={privateInfo.pushNotifications}
            onChange={(e) => void onUpdateNotificationPrefs(e.target.checked, privateInfo.emailNotifications)}
            className="w-4 h-4 rounded text-violet-600"
          />
        </label>

        <label className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-white/10 cursor-pointer">
          <span className="text-sm font-medium">{t.settings.emailNotifLabel}</span>
          <input
            type="checkbox"
            checked={privateInfo.emailNotifications}
            onChange={(e) => void onUpdateNotificationPrefs(privateInfo.pushNotifications, e.target.checked)}
            className="w-4 h-4 rounded text-violet-600"
          />
        </label>
      </section>

      {/* Blocked Users */}
      <section className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] p-5 space-y-3">
        <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400">{t.settings.blockedUsersTitle}</h2>
        {blocks.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">{t.settings.noBlockedUsers}</p>
        ) : (
          <div className="space-y-2">
            {blocks.map((b) => {
              const user = usersById[b.blockedId];
              return (
                <div key={b.id} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-white/5">
                  <span className="text-sm font-medium">{user?.displayName || b.blockedId}</span>
                  <button
                    type="button"
                    onClick={() => void onUnblock(b.blockedId)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-medium"
                  >
                    {t.settings.unblock}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Help, Android & About */}
      <section className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] p-5 space-y-4 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">{t.settings.helpTitle}</h3>
          <p>{t.settings.helpBody}</p>
        </div>
        <div className="pt-2 border-t border-slate-100 dark:border-white/10">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-violet-500" />
            <span>{t.settings.androidTitle}</span>
          </h3>
          <p>{t.settings.androidBody}</p>
        </div>
        <div className="pt-2 border-t border-slate-100 dark:border-white/10">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">{t.settings.aboutTitle}</h3>
          <p>{t.settings.aboutBody}</p>
        </div>
      </section>

      {/* Logout & Delete Account */}
      <section className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={() => void onLogout()}
          className="px-5 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0c0f18] text-sm font-semibold flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-white/5"
        >
          <LogOut className="w-4 h-4" />
          <span>{t.settings.logout}</span>
        </button>

        {confirmDelete ? (
          <div className="flex items-center gap-2">
            <span className="text-xs text-rose-500">{t.settings.deleteConfirm}</span>
            <button
              type="button"
              onClick={() => void onDeleteAccount()}
              className="px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold"
            >
              Confirm
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 text-xs"
            >
              {t.feed.cancel}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="px-4 py-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-500 text-xs font-semibold flex items-center gap-2 hover:bg-rose-500/15"
          >
            <Trash2 className="w-4 h-4" />
            <span>{t.settings.deleteAccount}</span>
          </button>
        )}
      </section>
    </div>
  );
};
