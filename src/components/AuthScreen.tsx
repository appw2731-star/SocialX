import React, { useState } from 'react';
import { Eye, EyeOff, Globe, Moon, Sun, ArrowRight, ShieldCheck } from 'lucide-react';
import { Language, ThemeMode } from '../types/social';
import { Translations } from '../i18n/translations';
import { BrandLogo } from './BrandLogo';
import { normalizeUsername, validateBirthYear, validateUsername } from '../utils/validation';

interface AuthScreenProps {
  t: Translations;
  lang: Language;
  theme: ThemeMode;
  onToggleLanguage: (lang: Language) => void;
  onToggleTheme: () => void;
  onGoogleSignIn: () => Promise<void>;
  onEmailSignIn: (email: string, password: string) => Promise<void>;
  onEmailSignUp: (params: {
    email: string;
    password: string;
    displayName: string;
    username: string;
    birthYear: number;
  }) => Promise<void>;
  onResetPassword: (email: string) => Promise<void>;
  onEnterPreview: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  t,
  lang,
  theme,
  onToggleLanguage,
  onToggleTheme,
  onGoogleSignIn,
  onEmailSignIn,
  onEmailSignUp,
  onResetPassword,
  onEnterPreview,
}) => {
  const [mode, setMode] = useState<'signin' | 'signup' | 'reset'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [birthYear, setBirthYear] = useState('2000');
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!email.trim()) {
      setError('Email address is required.');
      return;
    }

    if (mode === 'reset') {
      setBusy(true);
      try {
        await onResetPassword(email);
        setNotice(t.auth.resetSent);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to send reset email.');
      } finally {
        setBusy(false);
      }
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'signup') {
      if (!displayName.trim()) {
        setError('Full name is required.');
        return;
      }
      const cleanUname = normalizeUsername(username);
      const uCheck = validateUsername(cleanUname);
      if (!uCheck.valid) {
        setError(uCheck.reason || 'Invalid username.');
        return;
      }
      const yearNum = Number.parseInt(birthYear, 10);
      const bCheck = validateBirthYear(yearNum);
      if (!bCheck.valid) {
        setError(bCheck.reason || 'Minimum age is 13.');
        return;
      }
      if (!ageConfirmed) {
        setError('Please confirm that you meet the minimum age requirement (13+).');
        return;
      }

      setBusy(true);
      try {
        await onEmailSignUp({
          email,
          password,
          displayName,
          username: cleanUname,
          birthYear: yearNum,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Registration failed.');
      } finally {
        setBusy(false);
      }
      return;
    }

    setBusy(true);
    try {
      await onEmailSignIn(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setBusy(true);
    try {
      await onGoogleSignIn();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in could not be completed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#05060a] text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Top utility bar */}
      <header className="w-full max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
        <BrandLogo size="md" />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleLanguage(lang === 'en' ? 'bn' : 'en')}
            aria-label="Switch language"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] text-xs font-medium hover:bg-slate-100 dark:hover:bg-white/5 transition-colors whitespace-nowrap"
          >
            <Globe className="w-3.5 h-3.5 text-violet-500" />
            <span>{lang === 'en' ? 'বাংলা' : 'English'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? t.settings.lightMode : t.settings.darkMode}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-6 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Visual Hero Column */}
        <section className="lg:col-span-7 relative rounded-3xl overflow-hidden border border-slate-200 dark:border-white/10 min-h-[280px] lg:min-h-[600px] flex flex-col justify-between p-8 bg-[#070912]">
          <img
            src="/src/assets/images/hero_auth_backdrop_1796882592412.jpg"
            alt="SocialX architectural dark glass backdrop"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#05060a] via-[#05060a]/60 to-transparent" />

          <div className="relative z-10 flex items-center gap-3">
            <span className="text-xs font-medium text-violet-300 tracking-wide">SocialX · English &amp; বাংলা</span>
          </div>

          <div className="relative z-10 space-y-5 max-w-xl">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight">
              {t.auth.welcomeTitle}
            </h1>
            <p className="text-base text-slate-300 leading-relaxed">{t.tagline}</p>
            <div className="grid grid-cols-3 gap-4 pt-2 border-t border-white/10 text-slate-200">
              <div>
                <p className="text-sm font-semibold">Real-Time</p>
                <p className="text-xs text-slate-400">Text, photos &amp; voice</p>
              </div>
              <div>
                <p className="text-sm font-semibold">24h Stories</p>
                <p className="text-xs text-slate-400">Ephemeral moments</p>
              </div>
              <div>
                <p className="text-sm font-semibold">Private &amp; Safe</p>
                <p className="text-xs text-slate-400">Rule-enforced isolation</p>
              </div>
            </div>
          </div>
        </section>

        {/* Auth Form Column */}
        <section className="lg:col-span-5 flex flex-col justify-center">
          <div className="rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0c0f18] p-6 sm:p-8 shadow-xl shadow-black/5 dark:shadow-black/40 space-y-6">
            {/* Mode Tabs */}
            {mode !== 'reset' && (
              <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-white/5">
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setError(null);
                  }}
                  className={`py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    mode === 'signin'
                      ? 'bg-white dark:bg-[#151a2a] text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t.auth.signIn}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError(null);
                  }}
                  className={`py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                    mode === 'signup'
                      ? 'bg-white dark:bg-[#151a2a] text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t.auth.signUp}
                </button>
              </div>
            )}

            {mode === 'reset' && (
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">{t.auth.resetPassword}</h2>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setError(null);
                    setNotice(null);
                  }}
                  className="text-xs font-medium text-violet-500 hover:underline"
                >
                  {t.auth.backToSignIn}
                </button>
              </div>
            )}

            {error && (
              <div role="alert" className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-600 dark:text-rose-300">
                {error}
              </div>
            )}
            {notice && (
              <div role="status" className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-700 dark:text-emerald-300">
                {notice}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <>
                  <div>
                    <label htmlFor="auth-fullname" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                      {t.auth.fullNameLabel}
                    </label>
                    <input
                      id="auth-fullname"
                      type="text"
                      required
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="Maya Rahman"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="auth-username" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                        {t.auth.usernameLabel}
                      </label>
                      <input
                        id="auth-username"
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(normalizeUsername(e.target.value))}
                        placeholder="maya.ux"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="auth-birthyear" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                        {t.auth.birthYearLabel}
                      </label>
                      <input
                        id="auth-birthyear"
                        type="number"
                        min={1920}
                        max={new Date().getFullYear()}
                        required
                        value={birthYear}
                        onChange={(e) => setBirthYear(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm font-mono-tabular focus:outline-none focus:ring-2 focus:ring-violet-500"
                      />
                    </div>
                  </div>
                </>
              )}

              <div>
                <label htmlFor="auth-email" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  {t.auth.emailLabel}
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                />
              </div>

              {mode !== 'reset' && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="auth-password" className="text-xs font-medium text-slate-600 dark:text-slate-400">
                      {t.auth.passwordLabel}
                    </label>
                    {mode === 'signin' && (
                      <button
                        type="button"
                        onClick={() => {
                          setMode('reset');
                          setError(null);
                        }}
                        className="text-xs text-violet-500 hover:underline"
                      >
                        {t.auth.forgotPasswordLink}
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              {mode === 'signup' && (
                <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ageConfirmed}
                    onChange={(e) => setAgeConfirmed(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
                  />
                  <span>{t.auth.ageConfirmLabel}</span>
                </label>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 text-white text-sm font-semibold hover:opacity-95 transition-opacity disabled:opacity-60 flex items-center justify-center gap-2"
              >
                <span>
                  {mode === 'signin'
                    ? t.auth.signIn
                    : mode === 'signup'
                      ? t.auth.signUp
                      : t.auth.sendResetLink}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-slate-200 dark:border-white/10" />
              <span className="mx-3 text-xs text-slate-400">or</span>
              <div className="flex-grow border-t border-slate-200 dark:border-white/10" />
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleGoogle}
                disabled={busy}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-white/15 bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 text-sm font-medium transition-colors flex items-center justify-center gap-2.5"
              >
                <ShieldCheck className="w-4 h-4 text-blue-500" />
                <span>{t.auth.continueWithGoogle}</span>
              </button>

              <button
                type="button"
                onClick={onEnterPreview}
                className="w-full py-2.5 px-4 rounded-xl border border-violet-500/30 bg-violet-500/10 hover:bg-violet-500/15 text-violet-600 dark:text-violet-300 text-sm font-medium transition-colors"
              >
                {t.auth.explorePreview}
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
