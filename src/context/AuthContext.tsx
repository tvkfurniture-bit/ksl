import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ProjectRecord, PublicSettings, UserProfile } from '../types';
import {
  apiCall,
  ApiClientError,
  captureTrackingParamsFromUrl,
  clearStoredToken,
  getApiUrl,
  getStoredToken,
  getStoredTrackingParams,
  registerUnauthorizedHandler,
  setApiUrlOverride,
  setStoredToken,
} from '../services/api';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface AuthContextValue {
  user: UserProfile | null;
  loadingAuth: boolean;
  projects: ProjectRecord[];
  settings: PublicSettings;
  loadingPortfolio: boolean;
  portfolioError: string | null;
  apiConfigured: boolean;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  compareIds: string[];
  toggleCompare: (projectId: string) => void;
  toasts: ToastMessage[];
  notify: (type: 'success' | 'error' | 'info', text: string) => void;
  dismissToast: (id: string) => void;
  login: (email: string, password: string, requireAdmin?: boolean) => Promise<UserProfile>;
  register: (data: {
    fullName: string;
    email: string;
    password: string;
    company?: string;
    phone?: string;
    referralCode?: string;
  }) => Promise<UserProfile>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  refreshPortfolio: () => Promise<void>;
  connectBackendUrl: (url: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loadingAuth, setLoadingAuth] = useState<boolean>(true);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [settings, setSettings] = useState<PublicSettings>({
    brand_name: 'VenturePort',
    brand_tagline: 'Turnkey Digital Businesses & SaaS Opportunities',
    default_currency: 'INR',
  });
  const [loadingPortfolio, setLoadingPortfolio] = useState<boolean>(true);
  const [portfolioError, setPortfolioError] = useState<string | null>(null);
  const [apiConfigured, setApiConfigured] = useState<boolean>(Boolean(getApiUrl()));
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('vp_theme');
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('vp_theme', theme);
    } catch {
      // Ignore
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((type: 'success' | 'error' | 'info', text: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  const toggleCompare = useCallback(
    (projectId: string) => {
      setCompareIds((prev) => {
        if (prev.includes(projectId)) {
          return prev.filter((id) => id !== projectId);
        }
        if (prev.length >= 3) {
          notify('info', 'You can compare up to 3 projects side-by-side at a time.');
          return prev;
        }
        return [...prev, projectId];
      });
    },
    [notify]
  );

  const refreshPortfolio = useCallback(async () => {
    const url = getApiUrl();
    setApiConfigured(Boolean(url));
    if (!url) {
      setLoadingPortfolio(false);
      setPortfolioError('Backend Google Apps Script Web App URL is not connected yet.');
      return;
    }

    setLoadingPortfolio(true);
    setPortfolioError(null);
    try {
      const res = await apiCall<{ projects: ProjectRecord[]; settings: PublicSettings }>(
        'getPublicPortfolio',
        {},
        ''
      );
      setProjects(res.projects || []);
      if (res.settings) {
        setSettings((prev) => ({ ...prev, ...res.settings }));
      }
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : 'Unable to load portfolio from Google Sheets.';
      setPortfolioError(msg);
    } finally {
      setLoadingPortfolio(false);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token || !getApiUrl()) {
      setUser(null);
      setLoadingAuth(false);
      return;
    }
    try {
      const res = await apiCall<{ user: UserProfile }>('getCurrentUser');
      setUser(res.user);
    } catch {
      clearStoredToken();
      setUser(null);
    } finally {
      setLoadingAuth(false);
    }
  }, []);

  useEffect(() => {
    captureTrackingParamsFromUrl();
    const onHashChange = () => captureTrackingParamsFromUrl();
    window.addEventListener('hashchange', onHashChange);

    registerUnauthorizedHandler(() => {
      setUser(null);
      notify('error', 'Your session expired. Please sign in again.');
    });

    refreshPortfolio();
    refreshUser();

    return () => window.removeEventListener('hashchange', onHashChange);
  }, [refreshPortfolio, refreshUser, notify]);

  const login = useCallback(async (email: string, password: string, requireAdmin = false) => {
    const res = await apiCall<{ token: string; user: UserProfile }>(
      'login',
      { email, password, requireAdmin },
      ''
    );
    setStoredToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const register = useCallback(
    async (data: {
      fullName: string;
      email: string;
      password: string;
      company?: string;
      phone?: string;
      referralCode?: string;
    }) => {
      const tracking = getStoredTrackingParams();
      const res = await apiCall<{ token: string; user: UserProfile }>(
        'register',
        {
          ...data,
          referralCode: data.referralCode || tracking.referralCode,
        },
        ''
      );
      setStoredToken(res.token);
      setUser(res.user);
      return res.user;
    },
    []
  );

  const logout = useCallback(async () => {
    const token = getStoredToken();
    try {
      if (token && getApiUrl()) {
        await apiCall('logout', {});
      }
    } catch {
      // Ignore logout network error
    } finally {
      clearStoredToken();
      setUser(null);
    }
  }, []);

  const connectBackendUrl = useCallback(
    async (url: string) => {
      setApiUrlOverride(url);
      setApiConfigured(Boolean(getApiUrl()));
      await refreshPortfolio();
      await refreshUser();
    },
    [refreshPortfolio, refreshUser]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        loadingAuth,
        projects,
        settings,
        loadingPortfolio,
        portfolioError,
        apiConfigured,
        theme,
        toggleTheme,
        compareIds,
        toggleCompare,
        toasts,
        notify,
        dismissToast,
        login,
        register,
        logout,
        refreshUser,
        refreshPortfolio,
        connectBackendUrl,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }
  return ctx;
}
