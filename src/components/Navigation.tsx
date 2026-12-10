import React from 'react';
import {
  Bell,
  Home,
  MessageCircle,
  PlusSquare,
  Settings,
  Shield,
  User,
  Users,
} from 'lucide-react';
import { AppView, Language, ThemeMode, UserProfile } from '../types/social';
import { Translations } from '../i18n/translations';
import { BrandLogo } from './BrandLogo';
import { Avatar } from './Avatar';

interface NavigationProps {
  t: Translations;
  lang: Language;
  theme: ThemeMode;
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  currentUser: UserProfile;
  unreadInboxCount: number;
  unreadNotificationsCount: number;
  isAdmin: boolean;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
}

export const TopBar: React.FC<NavigationProps> = ({
  t,
  activeView,
  onNavigate,
  unreadInboxCount,
  unreadNotificationsCount,
  isAdmin,
}) => {
  return (
    <>
      {/* Desktop Top Header (3-zone contract) */}
      <header className="hidden lg:flex sticky top-0 z-30 h-16 w-full border-b border-slate-200 dark:border-white/10 bg-white/85 dark:bg-[#05060a]/85 glass-surface px-6 items-center justify-between gap-8">
        <div className="max-w-[1440px] w-full mx-auto flex items-center justify-between gap-8">
          <button type="button" onClick={() => onNavigate('feed')} className="focus:outline-none">
            <BrandLogo size="sm" />
          </button>

          <nav aria-label="Primary navigation" className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onNavigate('feed')}
              className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeView === 'feed'
                  ? 'text-violet-600 dark:text-violet-400'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t.nav.home}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('friends')}
              className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeView === 'friends'
                  ? 'text-violet-600 dark:text-violet-400'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t.nav.friends}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('inbox')}
              className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeView === 'inbox'
                  ? 'text-violet-600 dark:text-violet-400'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t.nav.inbox}
              {unreadInboxCount > 0 ? ` (${unreadInboxCount})` : ''}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeView === 'notifications'
                  ? 'text-violet-600 dark:text-violet-400'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t.nav.notifications}
              {unreadNotificationsCount > 0 ? ` (${unreadNotificationsCount})` : ''}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className={`text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeView === 'settings'
                  ? 'text-violet-600 dark:text-violet-400'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t.nav.settings}
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('create')}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-xs font-semibold hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
            >
              {t.nav.create}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Compact Top Header (52px) */}
      <header className="lg:hidden sticky top-0 z-30 h-[52px] w-full border-b border-slate-200 dark:border-white/10 bg-white/90 dark:bg-[#05060a]/90 glass-surface px-4 flex items-center justify-between">
        <button type="button" onClick={() => onNavigate('feed')} className="focus:outline-none">
          <BrandLogo size="sm" />
        </button>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onNavigate('notifications')}
            aria-label={t.nav.notifications}
            className="relative min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-white/5"
          >
            <Bell className="w-5 h-5" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-2 right-2 min-w-[16px] h-4 px-1 rounded-full bg-violet-600 text-white text-[10px] font-bold flex items-center justify-center font-mono-tabular">
                {unreadNotificationsCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            aria-label={t.nav.settings}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-white/5"
          >
            <Settings className="w-5 h-5" />
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              aria-label={t.nav.admin}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 text-violet-500"
            >
              <Shield className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>
    </>
  );
};

export const Navigation: React.FC<NavigationProps> = ({
  t,
  activeView,
  onNavigate,
  currentUser,
  unreadInboxCount,
  unreadNotificationsCount,
  isAdmin,
}) => {
  const desktopNavItems: { id: AppView; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'feed', label: t.nav.home, icon: <Home className="w-5 h-5" /> },
    { id: 'friends', label: t.nav.friends, icon: <Users className="w-5 h-5" /> },
    { id: 'inbox', label: t.nav.inbox, icon: <MessageCircle className="w-5 h-5" />, badge: unreadInboxCount },
    {
      id: 'notifications',
      label: t.nav.notifications,
      icon: <Bell className="w-5 h-5" />,
      badge: unreadNotificationsCount,
    },
    { id: 'profile', label: t.nav.profile, icon: <User className="w-5 h-5" /> },
    { id: 'settings', label: t.nav.settings, icon: <Settings className="w-5 h-5" /> },
  ];

  if (isAdmin) {
    desktopNavItems.push({ id: 'admin', label: t.nav.admin, icon: <Shield className="w-5 h-5" /> });
  }

  const mobileTabs: { id: AppView; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'feed', label: t.nav.home, icon: <Home className="w-5 h-5" /> },
    { id: 'friends', label: t.nav.friends, icon: <Users className="w-5 h-5" /> },
    { id: 'create', label: t.nav.create, icon: <PlusSquare className="w-5 h-5" /> },
    { id: 'inbox', label: t.nav.inbox, icon: <MessageCircle className="w-5 h-5" />, badge: unreadInboxCount },
    { id: 'profile', label: t.nav.profile, icon: <User className="w-5 h-5" /> },
  ];

  return (
    <>

      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex flex-col justify-between w-60 shrink-0 sticky top-16 h-[calc(100vh-4rem)] border-r border-slate-200 dark:border-white/10 bg-white/50 dark:bg-[#070910] p-4">
        <div className="space-y-1.5">
          {desktopNavItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? 'bg-gradient-to-r from-violet-600/15 to-blue-600/15 text-violet-600 dark:text-white border border-violet-500/30'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  {item.icon}
                  <span className="whitespace-nowrap">{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="text-xs font-mono-tabular font-semibold text-violet-500">{item.badge}</span>
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onNavigate('profile')}
          className="flex items-center gap-3 p-2.5 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] hover:border-violet-500/40 transition-colors text-left"
        >
          <Avatar
            src={currentUser.photoURL}
            name={currentUser.displayName}
            size="sm"
            online={currentUser.online}
            showOnline={currentUser.showOnlineStatus}
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate">{currentUser.displayName}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">@{currentUser.username}</p>
          </div>
        </button>
      </aside>

      {/* Mobile Bottom Navigation (5 required destinations) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 border-t border-slate-200 dark:border-white/10 bg-white/95 dark:bg-[#05060a]/95 glass-surface grid grid-cols-5 items-center px-1"
      >
        {mobileTabs.map((tab) => {
          const active = activeView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`relative min-h-[48px] flex flex-col items-center justify-center gap-1 rounded-xl transition-colors ${
                active ? 'text-violet-600 dark:text-violet-400' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {tab.icon}
              <span className="text-[11px] font-medium leading-none whitespace-nowrap">{tab.label}</span>
              {tab.badge !== undefined && tab.badge > 0 && (
                <span className="absolute top-1.5 right-3 min-w-[16px] h-4 px-1 rounded-full bg-violet-600 text-white text-[10px] font-bold flex items-center justify-center font-mono-tabular">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
};
