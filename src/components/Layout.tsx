import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function Layout({ children }: { children: ReactNode }) {
  const { user, profile, demoMode, demoRole, setDemoRole, canReview, logOut } = useAuth();
  const navigate = useNavigate();
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('pogi_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('pogi_theme', theme);
  }, [theme]);

  const handleSignOut = async () => {
    await logOut();
    navigate('/');
  };

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {demoMode && (
        <div className="demo-bar" role="region" aria-label="Demo mode notice">
          <span>
            <strong>Local Demo Mode</strong> — Firebase is not connected yet. Progress and RN review
            changes save in this browser.
          </span>
          <div className="demo-role-switch" role="group" aria-label="Switch preview role">
            <button
              type="button"
              className={`pill-btn ${demoRole === 'student' ? 'active' : ''}`}
              onClick={() => setDemoRole('student')}
            >
              Student view
            </button>
            <button
              type="button"
              className={`pill-btn ${demoRole === 'reviewer' ? 'active' : ''}`}
              onClick={() => setDemoRole('reviewer')}
            >
              RN Reviewer view
            </button>
          </div>
        </div>
      )}

      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand">
            <span className="brand-mark" aria-hidden="true">
              P+
            </span>
            <span className="brand-text">
              <strong>POGI Academy</strong>
              <small>NCLEX-RN Practice</small>
            </span>
          </Link>

          <nav aria-label="Primary" className="main-nav">
            <NavLink to="/practice">Practice</NavLink>
            <NavLink to="/analytics">Progress</NavLink>
            {canReview && <NavLink to="/review">RN Review</NavLink>}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            >
              {theme === 'light' ? 'Dark' : 'Light'}
            </button>

            {!demoMode &&
              (user ? (
                <div className="user-chip">
                  <span className="user-name">{profile?.displayName || user.email}</span>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={handleSignOut}>
                    Sign out
                  </button>
                </div>
              ) : (
                <Link to="/auth" className="btn btn-primary btn-sm">
                  Sign in
                </Link>
              ))}
          </div>
        </div>
      </header>

      <main id="main-content" className="main-content" tabIndex={-1}>
        {children}
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <strong>POGI Academy</strong> — Original NCLEX-RN® practice questions reviewed by a
            Registered Nurse.
          </div>
          <p className="disclaimer">
            <strong>Disclaimer:</strong> NCLEX® and NCLEX-RN® are registered trademarks of the
            National Council of State Boards of Nursing, Inc. (NCSBN). POGI Academy is not
            affiliated with, endorsed by, or sponsored by NCSBN. All questions are original
            educational study materials and do not constitute clinical advice.
          </p>
        </div>
      </footer>
    </div>
  );
}
