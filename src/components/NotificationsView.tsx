import React from 'react';
import { Bell, CheckCheck, Megaphone } from 'lucide-react';
import { AnnouncementItem, Language, NotificationItem } from '../types/social';
import { Translations } from '../i18n/translations';
import { Avatar } from './Avatar';
import { formatRelativeTime } from '../utils/validation';

interface NotificationsViewProps {
  t: Translations;
  lang: Language;
  notifications: NotificationItem[];
  announcements: AnnouncementItem[];
  onMarkAllRead: () => Promise<void>;
  onClickNotification: (n: NotificationItem) => void;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  t,
  lang,
  notifications,
  announcements,
  onMarkAllRead,
  onClickNotification,
}) => {
  const hasUnread = notifications.some((n) => !n.read);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">{t.notifications.title}</h1>
        {hasUnread && (
          <button
            type="button"
            onClick={() => void onMarkAllRead()}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] text-xs font-semibold flex items-center gap-1.5 hover:border-violet-500/40"
          >
            <CheckCheck className="w-4 h-4 text-violet-500" />
            <span>{t.notifications.markAllRead}</span>
          </button>
        )}
      </div>

      {announcements.length > 0 && (
        <section className="space-y-2.5">
          <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-2">
            <Megaphone className="w-3.5 h-3.5 text-violet-500" />
            <span>{t.notifications.announcements}</span>
          </h2>
          {announcements.map((ann) => (
            <div
              key={ann.id}
              className="rounded-2xl border border-violet-500/30 bg-violet-500/10 p-4 space-y-1"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-violet-700 dark:text-violet-300">{ann.title}</p>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {formatRelativeTime(ann.createdAt, lang)}
                </span>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">{ann.body}</p>
            </div>
          ))}
        </section>
      )}

      <div className="space-y-2.5">
        {notifications.map((n) => (
          <button
            key={n.id}
            type="button"
            onClick={() => onClickNotification(n)}
            className={`w-full text-left rounded-2xl border p-4 flex items-center gap-3.5 transition-colors ${
              n.read
                ? 'border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18]'
                : 'border-violet-500/40 bg-violet-500/5 dark:bg-violet-500/10'
            }`}
          >
            <Avatar src={n.actorPhotoURL} name={n.actorName} size="md" />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-slate-800 dark:text-slate-100">{n.message}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {formatRelativeTime(n.createdAt, lang)}
              </p>
            </div>
            {!n.read && <span className="w-2.5 h-2.5 rounded-full bg-violet-500 shrink-0" />}
          </button>
        ))}

        {notifications.length === 0 && (
          <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] p-10 text-center space-y-2 text-slate-500 dark:text-slate-400">
            <Bell className="w-7 h-7 mx-auto opacity-50" />
            <p className="text-sm">{t.notifications.empty}</p>
          </div>
        )}
      </div>
    </div>
  );
};
