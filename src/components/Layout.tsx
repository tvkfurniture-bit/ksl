import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  ExternalLink,
  Github,
  Info,
  LayoutDashboard,
  Linkedin,
  LogOut,
  Menu,
  MessageCircle,
  Moon,
  Plug,
  Shield,
  Sun,
  Twitter,
  X,
  Youtube,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getApiUrl, isSafeHttpUrl } from '../services/api';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    user,
    settings,
    apiConfigured,
    theme,
    toggleTheme,
    toasts,
    dismissToast,
    logout,
    connectBackendUrl,
    notify,
  } = useAuth();

  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [connectOpen, setConnectOpen] = useState(false);
  const [apiInput, setApiInput] = useState(getApiUrl());
  const [connecting, setConnecting] = useState(false);
  const [cookieAccepted, setCookieAccepted] = useState<boolean>(() => {
    try {
      return localStorage.getItem('vp_cookie_ack') === '1';
    } catch {
      return false;
    }
  });

  const brandName = settings.brand_name || 'VenturePort';
  const isAdminOrManager = user && (user.role === 'ADMIN' || user.role === 'MANAGER');

  const publicLinks = [
    { to: '/', label: 'Home' },
    { to: '/opportunities', label: 'Portfolio' },
    { to: '/models', label: 'Participation Models' },
    { to: '/how-it-works', label: 'How It Works' },
    { to: '/matcher', label: 'AI Matcher' },
    { to: '/about', label: 'About' },
    { to: '/faqs', label: 'FAQs' },
    { to: '/contact', label: 'Contact' },
  ];

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    notify('info', 'You have been signed out.');
    navigate('/');
  };

  const handleConnectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setConnecting(true);
    try {
      await connectBackendUrl(apiInput);
      setConnectOpen(false);
      notify('success', 'Connected to Google Apps Script backend.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Connection failed.');
    } finally {
      setConnecting(false);
    }
  };

  const acceptCookies = () => {
    setCookieAccepted(true);
    try {
      localStorage.setItem('vp_cookie_ack', '1');
    } catch {
      // Ignore
    }
  };

  const socialItems = [
    { key: 'social_linkedin', label: 'LinkedIn', icon: Linkedin },
    { key: 'social_twitter', label: 'X / Twitter', icon: Twitter },
    { key: 'social_youtube', label: 'YouTube', icon: Youtube },
    { key: 'social_github', label: 'GitHub', icon: Github },
    { key: 'social_whatsapp_channel', label: 'WhatsApp', icon: MessageCircle },
  ].filter((item) => isSafeHttpUrl(settings[item.key]));

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
      {/* Sticky Navigation Header (Zero top banner artifacts) */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2.5 focus:outline-none">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-700 text-white shadow-sm">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
                  <path d="M5 6l7 12 7-12h-3.4L12 12.2 8.4 6H5z" fill="currentColor" />
                </svg>
              </div>
              <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                {brandName}
              </span>
            </Link>

            <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
              {publicLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2 text-sm font-medium transition ${
                      isActive
                        ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {!apiConfigured && (
              <button
                type="button"
                onClick={() => setConnectOpen(true)}
                title="Connect Google Apps Script URL"
                className="hidden items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900 sm:inline-flex dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
              >
                <Plug className="h-3.5 w-3.5 text-amber-600" />
                <span>Connect API</span>
              </button>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>

            <div className="hidden items-center gap-2 sm:flex">
              {user ? (
                <>
                  <Link
                    to="/portal/notifications"
                    aria-label="Notifications"
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Bell className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/portal"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <LayoutDashboard className="h-4 w-4 text-brand-600" />
                    Portal
                  </Link>
                  {isAdminOrManager && (
                    <Link
                      to="/admin"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-brand-700 dark:hover:bg-brand-600"
                    >
                      <Shield className="h-4 w-4" />
                      Admin
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    aria-label="Sign out"
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-rose-950"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    className="rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-800"
                  >
                    Partner Access
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 lg:hidden dark:border-slate-700 dark:text-slate-200"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 lg:hidden dark:border-slate-800 dark:bg-slate-900">
            <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
              {publicLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2.5 text-sm font-medium ${
                      isActive
                        ? 'bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                    }`
                  }
                >
                  {link.label}
                </NavLink>
              ))}

              {!apiConfigured && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setConnectOpen(true);
                  }}
                  className="mt-2 flex items-center justify-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
                >
                  <Plug className="h-3.5 w-3.5 text-amber-600" />
                  Connect Google Apps Script URL
                </button>
              )}

              <div className="my-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                {user ? (
                  <div className="flex flex-col gap-2">
                    <Link
                      to="/portal"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg bg-brand-700 px-4 py-2.5 text-center text-sm font-semibold text-white"
                    >
                      Open Partner Portal
                    </Link>
                    {isAdminOrManager && (
                      <Link
                        to="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg bg-slate-900 px-4 py-2.5 text-center text-sm font-semibold text-white dark:bg-slate-800"
                      >
                        Open Admin Center
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-rose-600 dark:border-slate-700"
                    >
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <Link
                      to="/login"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold dark:border-slate-700"
                    >
                      Sign In
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg bg-brand-700 px-4 py-2.5 text-center text-sm font-semibold text-white"
                    >
                      Create Partner Account
                    </Link>
                  </div>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-700 text-white">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
                    <path d="M5 6l7 12 7-12h-3.4L12 12.2 8.4 6H5z" fill="currentColor" />
                  </svg>
                </div>
                <span className="font-display text-base font-bold">{brandName}</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {settings.brand_tagline ||
                  'Turn technology into independently operated, highly automated businesses that create measurable value and sustainable recurring income.'}
              </p>
              {socialItems.length > 0 && (
                <div className="mt-4 flex items-center gap-2">
                  {socialItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <a
                        key={item.key}
                        href={settings[item.key]}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={item.label}
                        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-brand-600 hover:text-brand-700 dark:border-slate-700 dark:text-slate-300"
                      >
                        <Icon className="h-4 w-4" />
                      </a>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Opportunities
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <li><Link to="/opportunities" className="hover:text-brand-700">Browse Portfolio</Link></li>
                <li><Link to="/models" className="hover:text-brand-700">Participation Models</Link></li>
                <li><Link to="/matcher" className="hover:text-brand-700">AI Opportunity Matcher</Link></li>
                <li><Link to="/how-it-works" className="hover:text-brand-700">How It Works</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Company &amp; Support
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <li><Link to="/about" className="hover:text-brand-700">About &amp; Vision</Link></li>
                <li><Link to="/faqs" className="hover:text-brand-700">FAQs</Link></li>
                <li><Link to="/contact" className="hover:text-brand-700">Contact &amp; Discovery Call</Link></li>
                <li><Link to="/portal" className="hover:text-brand-700">Partner Portal</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Legal &amp; Governance
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                <li><Link to="/terms" className="hover:text-brand-700">Terms &amp; Conditions</Link></li>
                <li><Link to="/privacy" className="hover:text-brand-700">Privacy Policy</Link></li>
                <li><Link to="/cookies" className="hover:text-brand-700">Cookie &amp; Storage Policy</Link></li>
                <li><Link to="/admin/login" className="hover:text-brand-700">Admin Console Login</Link></li>
                <li>
                  <button
                    type="button"
                    onClick={() => setConnectOpen(true)}
                    className="inline-flex items-center gap-1 text-left text-xs text-slate-500 hover:text-brand-700"
                  >
                    <Plug className="h-3 w-3" /> Backend API Connection
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 sm:flex-row dark:border-slate-800 dark:text-slate-400">
            <p>&copy; {new Date().getFullYear()} {brandName}. All rights reserved.</p>
            <p>Powered by Google Apps Script, Sheets, Drive, Calendar &amp; Gemini Free Tier.</p>
          </div>
        </div>
      </footer>

      {/* Sleek, Non-Intrusive Floating Cookie Pill */}
      {!cookieAccepted && (
        <aside
          aria-label="Storage and Cookie Notice"
          className="fixed bottom-3 inset-x-3 z-40 max-w-sm rounded-2xl border border-slate-200/90 bg-white/95 p-3 shadow-elevated backdrop-blur-md sm:bottom-4 sm:left-4 sm:right-auto dark:border-slate-800 dark:bg-slate-900/95"
        >
          <div className="flex items-center gap-2">
            <div className="flex-1 text-[11px] leading-tight text-slate-600 dark:text-slate-300">
              Essential storage used for auth, theme &amp; referral links.{' '}
              <Link to="/cookies" className="font-semibold text-brand-700 underline dark:text-brand-400">
                Policy
              </Link>
            </div>
            <button
              type="button"
              onClick={acceptCookies}
              aria-label="Accept and close storage notice"
              className="rounded-lg bg-brand-700 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-brand-800 active:scale-95"
            >
              Got It
            </button>
            <button
              type="button"
              onClick={acceptCookies}
              aria-label="Dismiss notice"
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </aside>
      )}

      {/* Backend Connection Modal */}
      {connectOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="connect-gas-title"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-elevated dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between">
              <div>
                <h2 id="connect-gas-title" className="text-lg font-bold text-slate-900 dark:text-white">
                  Connect Google Apps Script Backend
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Paste your deployed Google Apps Script Web App <code className="font-mono">/exec</code> URL.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConnectOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleConnectSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Web App Deployment URL
                </label>
                <input
                  type="url"
                  required
                  value={apiInput}
                  onChange={(e) => setApiInput(e.target.value)}
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-600 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <a
                  href="https://script.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-brand-700 hover:underline dark:text-brand-400"
                >
                  Open Apps Script <ExternalLink className="h-3 w-3" />
                </a>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConnectOpen(false)}
                    className="rounded-lg border border-slate-200 px-3.5 py-2 font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={connecting}
                    className="rounded-lg bg-brand-700 px-4 py-2 font-semibold text-white hover:bg-brand-800 disabled:opacity-60"
                  >
                    {connecting ? 'Connecting...' : 'Save & Sync'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Stack */}
      <div className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0" aria-live="polite">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`flex items-start gap-2.5 rounded-xl border p-3.5 shadow-elevated ${
              toast.type === 'error'
                ? 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-100'
                : toast.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-100'
                : 'border-slate-200 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            ) : toast.type === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
            )}
            <p className="flex-1 text-xs font-medium leading-relaxed">{toast.text}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 opacity-60 hover:opacity-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
