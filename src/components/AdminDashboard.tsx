import React, { useState } from 'react';
import { Megaphone, ShieldAlert, Trash2, Users } from 'lucide-react';
import { AdminLogItem, Language, ReportItem, UserProfile } from '../types/social';
import { Translations } from '../i18n/translations';
import { formatRelativeTime } from '../utils/validation';

interface AdminDashboardProps {
  t: Translations;
  lang: Language;
  isAdmin: boolean;
  stats: {
    totalUsers: number;
    activeUsers: number;
    totalPosts: number;
    totalMessages: number;
  };
  users: UserProfile[];
  reports: ReportItem[];
  logs: AdminLogItem[];
  onModerateUser: (uid: string, status: 'active' | 'suspended' | 'banned') => Promise<void>;
  onModerateReport: (report: ReportItem, status: 'dismissed' | 'actioned', removePost: boolean) => Promise<void>;
  onPublishAnnouncement: (title: string, body: string, priority: 'normal' | 'important') => Promise<void>;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  t,
  lang,
  isAdmin,
  stats,
  users,
  reports,
  logs,
  onModerateUser,
  onModerateReport,
  onPublishAnnouncement,
}) => {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [priority, setPriority] = useState<'normal' | 'important'>('important');
  const [busy, setBusy] = useState(false);

  if (!isAdmin) {
    return (
      <div className="rounded-3xl border border-rose-500/30 bg-rose-500/10 p-8 text-center space-y-2">
        <ShieldAlert className="w-8 h-8 text-rose-500 mx-auto" />
        <h1 className="text-lg font-bold">{t.admin.title}</h1>
        <p className="text-sm text-slate-600 dark:text-slate-300">{t.admin.accessDenied}</p>
      </div>
    );
  }

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    setBusy(true);
    try {
      await onPublishAnnouncement(title, body, priority);
      setTitle('');
      setBody('');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{t.admin.title}</h1>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: t.admin.totalUsers, value: stats.totalUsers },
          { label: t.admin.activeUsers, value: stats.activeUsers },
          { label: t.admin.totalPosts, value: stats.totalPosts },
          { label: t.admin.totalMessages, value: stats.totalMessages },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] p-4 space-y-1"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">{kpi.label}</p>
            <p className="text-2xl font-bold font-mono-tabular">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Announcements Publisher */}
      <section className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] p-5 space-y-4">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <Megaphone className="w-4 h-4 text-violet-500" />
          <span>{t.admin.publishAnnouncement}</span>
        </h2>
        <form onSubmit={handlePublish} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.admin.announcementTitle}
              className="sm:col-span-3 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm"
            />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as 'normal' | 'important')}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium"
            >
              <option value="important" className="bg-white dark:bg-[#0c0f18]">Important</option>
              <option value="normal" className="bg-white dark:bg-[#0c0f18]">Normal</option>
            </select>
          </div>
          <textarea
            rows={2}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={t.admin.announcementBody}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm"
          />
          <button
            type="submit"
            disabled={busy}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-xs font-semibold disabled:opacity-50"
          >
            {t.admin.publishAnnouncement}
          </button>
        </form>
      </section>

      {/* Reported Content Queue */}
      <section className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] p-5 space-y-4">
        <h2 className="text-sm font-semibold">{t.admin.reportsQueue}</h2>
        <div className="divide-y divide-slate-100 dark:divide-white/10">
          {reports.map((report) => (
            <div key={report.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-sm font-medium">
                  {report.targetType.toUpperCase()} · {report.reason}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Target: {report.targetId} · Status: {report.status} · {formatRelativeTime(report.createdAt, lang)}
                </p>
                {report.details && <p className="text-xs text-slate-400">{report.details}</p>}
              </div>
              {report.status === 'pending' && (
                <div className="flex flex-wrap items-center gap-2">
                  {report.targetType === 'post' && (
                    <button
                      type="button"
                      onClick={() => void onModerateReport(report, 'actioned', true)}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{t.admin.removePost}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void onModerateReport(report, 'actioned', false)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                  >
                    {t.admin.resolveReport}
                  </button>
                  <button
                    type="button"
                    onClick={() => void onModerateReport(report, 'dismissed', false)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-medium"
                  >
                    {t.admin.dismissReport}
                  </button>
                </div>
              )}
            </div>
          ))}
          {reports.length === 0 && (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-4">No reports in moderation queue.</p>
          )}
        </div>
      </section>

      {/* User Management */}
      <section className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] p-5 space-y-4">
        <h2 className="text-sm font-semibold flex items-center gap-2">
          <Users className="w-4 h-4 text-blue-500" />
          <span>{t.admin.userManagement}</span>
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 dark:border-white/10 text-slate-500">
              <tr>
                <th className="py-2 pr-4">User</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 pr-4 text-right font-mono-tabular">Friends</th>
                <th className="py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {users.map((u) => (
                <tr key={u.uid} className="h-11">
                  <td className="py-2 pr-4">
                    <span className="font-semibold">{u.displayName}</span>{' '}
                    <span className="text-slate-400">@{u.username}</span>
                  </td>
                  <td className="py-2 pr-4 capitalize">{u.accountStatus}</td>
                  <td className="py-2 pr-4 text-right font-mono-tabular">{u.friendsCount}</td>
                  <td className="py-2 text-right space-x-1.5 whitespace-nowrap">
                    {u.accountStatus !== 'active' ? (
                      <button
                        type="button"
                        onClick={() => void onModerateUser(u.uid, 'active')}
                        className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-medium"
                      >
                        {t.admin.restore}
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => void onModerateUser(u.uid, 'suspended')}
                          className="px-2.5 py-1 rounded-lg border border-amber-500/40 text-amber-500 font-medium"
                        >
                          {t.admin.suspend}
                        </button>
                        <button
                          type="button"
                          onClick={() => void onModerateUser(u.uid, 'banned')}
                          className="px-2.5 py-1 rounded-lg border border-rose-500/40 text-rose-500 font-medium"
                        >
                          {t.admin.ban}
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Audit Logs */}
      <section className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] p-5 space-y-3">
        <h2 className="text-sm font-semibold">{t.admin.auditLogs}</h2>
        <div className="space-y-2 text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
          {logs.map((log) => (
            <div key={log.id} className="flex items-center justify-between border-b border-slate-100 dark:border-white/5 pb-1.5">
              <span>
                {log.action} · {log.targetType} ({log.targetId})
              </span>
              <span>{formatRelativeTime(log.createdAt, lang)}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
