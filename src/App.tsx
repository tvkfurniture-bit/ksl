import React from 'react';
import { HashRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import {
  HowItWorksPage,
  OpportunitiesListPage,
  ParticipationModelsPage,
  ProjectDetailPage,
} from './pages/PortfolioPages';
import {
  AboutPage,
  AiMatcherPage,
  ContactPage,
  FaqsPage,
  LegalPage,
} from './pages/MatcherAndInfoPages';
import { ForgotPasswordPage, LoginPage, RegisterPage } from './pages/AuthPages';
import { PartnerPortalPage } from './pages/PartnerPortalPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const RequireAuth: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { user, loadingAuth } = useAuth();
  if (loadingAuth) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-700 border-t-transparent" />
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

const RequireAdmin: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { user, loadingAuth } = useAuth();
  if (loadingAuth) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-700 border-t-transparent" />
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/admin/login" replace />;
  }
  if (user.role !== 'ADMIN' && user.role !== 'MANAGER') {
    return <Navigate to="/portal" replace />;
  }
  return children;
};

const NotFoundPage: React.FC = () => (
  <div className="mx-auto max-w-xl px-4 py-24 text-center">
    <h1 className="font-display text-3xl font-extrabold">404 — Page Not Found</h1>
    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
      The requested page does not exist.
    </p>
    <Link
      to="/"
      className="mt-6 inline-block rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white"
    >
      Return Home
    </Link>
  </div>
);

export const App: React.FC = () => {
  return (
    <HashRouter>
      <AuthProvider>
        <Layout>
          <Routes>
            {/* Public Pages */}
            <Route path="/" element={<HomePage />} />
            <Route path="/opportunities" element={<OpportunitiesListPage />} />
            <Route path="/opportunities/:slug" element={<ProjectDetailPage />} />
            <Route path="/models" element={<ParticipationModelsPage />} />
            <Route path="/pricing" element={<ParticipationModelsPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/matcher" element={<AiMatcherPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/faqs" element={<FaqsPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/terms" element={<LegalPage docType="terms" />} />
            <Route path="/privacy" element={<LegalPage docType="privacy" />} />
            <Route path="/cookies" element={<LegalPage docType="cookies" />} />

            {/* Auth Pages */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/admin/login" element={<LoginPage adminMode />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            {/* Authenticated Partner Portal */}
            <Route
              path="/portal/*"
              element={
                <RequireAuth>
                  <PartnerPortalPage />
                </RequireAuth>
              }
            />

            {/* Authenticated Admin Command Center */}
            <Route
              path="/admin/*"
              element={
                <RequireAdmin>
                  <AdminDashboardPage />
                </RequireAdmin>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Layout>
      </AuthProvider>
    </HashRouter>
  );
};

export default App;
