import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { SITE_CONTACT } from '../config/siteConfig';
import { useAuth } from '../contexts/AuthContext';

export function Layout({ children }: { children: ReactNode }) {
  const { user, profile, isAdmin, canReview, hasActiveAccess, logOut } = useAuth();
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

      {profile?.warningMessage && (
        <div className="warning-banner" role="alert">
          <strong>Account Notice:</strong> {profile.warningMessage}{' '}
          <Link to="/account">View details</Link>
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
              <small>NCLEX-RN · Global Nursing · Travel</small>
            </span>
          </Link>

          <nav aria-label="Primary" className="main-nav">
            <NavLink to="/services">Services</NavLink>
            <NavLink to="/team">Team</NavLink>
            <NavLink to="/enroll">Plans & Pay</NavLink>
            {hasActiveAccess ? (
              <>
                <NavLink to="/practice">NCLEX Portal</NavLink>
                <NavLink to="/analytics">Progress</NavLink>
              </>
            ) : (
              user && <NavLink to="/account">My Account</NavLink>
            )}
            {isAdmin && <NavLink to="/admin">Admin</NavLink>}
            {!isAdmin && canReview && <NavLink to="/review">RN Review</NavLink>}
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

            {user ? (
              <div className="user-chip">
                <Link to="/account" className="user-name">
                  {profile?.displayName || user.email}
                </Link>
                <button type="button" className="btn btn-ghost btn-sm" onClick={handleSignOut}>
                  Sign out
                </button>
              </div>
            ) : (
              <Link to="/auth" className="btn btn-primary btn-sm">
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      <main id="main-content" className="main-content" tabIndex={-1}>
        {children}
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-top">
            <span>
              <strong>{SITE_CONTACT.brandName}</strong> — {SITE_CONTACT.tagline} ·{' '}
              {SITE_CONTACT.email} · {SITE_CONTACT.whatsappDisplay}
            </span>
            <div className="footer-links">
              <Link to="/services">Services</Link>
              <Link to="/team">Team</Link>
              <Link to="/enroll">Plans & Payment</Link>
              <Link to="/auth">Login</Link>
            </div>
          </div>
          <p className="disclaimer">
            <strong>Disclaimer:</strong> NCLEX® and NCLEX-RN® are registered trademarks of the
            National Council of State Boards of Nursing, Inc. (NCSBN). POGI Academy is not
            affiliated with, endorsed by, or sponsored by NCSBN. All practice questions are original
            educational study materials and do not constitute clinical or legal immigration advice.
          </p>
        </div>
      </footer>
    </div>
  );
}
