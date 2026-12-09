import type { ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AccountPage } from './pages/AccountPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { AuthPage } from './pages/AuthPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { PlansPage } from './pages/PlansPage';
import { HomePage } from './pages/HomePage';
import { PracticeSetupPage } from './pages/PracticeSetupPage';
import { ResultsPage } from './pages/ResultsPage';
import { ReviewPage } from './pages/ReviewPage';
import { ServicesPage } from './pages/ServicesPage';
import { SessionPage } from './pages/SessionPage';
import { TeamPage } from './pages/TeamPage';

function RequireLogin({ children }: { children: ReactNode }) {
  const { user, profile, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="container"><div className="card">Loading…</div></div>;
  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/auth?next=${next}`} replace />;
  }
  if (!profile) return <div className="container"><div className="card">Loading your account…</div></div>;
  return <>{children}</>;
}

function RequireActiveStudent({ children }: { children: ReactNode }) {
  const { user, loading, hasActiveAccess } = useAuth();
  if (loading) return <div className="container"><div className="card">Checking access…</div></div>;
  if (!user) return <Navigate to="/auth" replace />;
  if (!hasActiveAccess) return <Navigate to="/account" replace />;
  return <>{children}</>;
}

function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, loading, isAdmin } = useAuth();
  if (loading) return <div className="container"><div className="card">Checking permissions…</div></div>;
  if (!user) return <Navigate to="/auth" replace />;
  if (!isAdmin) return <Navigate to="/account" replace />;
  return <>{children}</>;
}

function RequireReviewer({ children }: { children: ReactNode }) {
  const { user, loading, canReview } = useAuth();
  if (loading) return <div className="container"><div className="card">Checking permissions…</div></div>;
  if (!user) return <Navigate to="/auth" replace />;
  if (!canReview) return <Navigate to="/account" replace />;
  return <>{children}</>;
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            {/* Public website */}
            <Route path="/" element={<HomePage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/team" element={<TeamPage />} />
            <Route path="/enroll" element={<Navigate to="/plans" replace />} />
            <Route
              path="/plans"
              element={
                <RequireLogin>
                  <PlansPage />
                </RequireLogin>
              }
            />
            <Route
              path="/checkout/:planId"
              element={
                <RequireLogin>
                  <CheckoutPage />
                </RequireLogin>
              }
            />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/account" element={<AccountPage />} />

            {/* Paid Student Portal */}
            <Route
              path="/practice"
              element={
                <RequireActiveStudent>
                  <PracticeSetupPage />
                </RequireActiveStudent>
              }
            />
            <Route
              path="/session"
              element={
                <RequireActiveStudent>
                  <SessionPage />
                </RequireActiveStudent>
              }
            />
            <Route
              path="/results"
              element={
                <RequireActiveStudent>
                  <ResultsPage />
                </RequireActiveStudent>
              }
            />
            <Route
              path="/analytics"
              element={
                <RequireActiveStudent>
                  <AnalyticsPage />
                </RequireActiveStudent>
              }
            />

            {/* Admin & RN Review */}
            <Route
              path="/admin"
              element={
                <RequireAdmin>
                  <AdminDashboardPage />
                </RequireAdmin>
              }
            />
            <Route
              path="/review"
              element={
                <RequireReviewer>
                  <ReviewPage />
                </RequireReviewer>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  );
}
