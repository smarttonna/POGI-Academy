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
    return 'light';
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
            <NavLink to="/" end>
              Home
            </NavLink>
            <NavLink to="/services">Services</NavLink>
            <NavLink to="/team">Team</NavLink>
            <NavLink to="/enroll">Plans &amp; Pay</NavLink>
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
              className="btn btn-ghost btn-pill btn-sm"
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
                <button type="button" className="btn btn-ghost btn-pill btn-sm" onClick={handleSignOut}>
                  Sign out
                </button>
              </div>
            ) : (
              <Link to="/auth" className="btn btn-primary btn-pill btn-sm">
                Log in
              </Link>
            )}
          </div>
        </div>
      </header>

      <main id="main-content" className="main-content" tabIndex={-1}>
        {children}
      </main>

      <footer className="site-footer fd-navy-footer">
        <div className="container fd-footer-grid">
          <div className="stack-sm">
            <div className="fd-footer-brand">POGI Academy</div>
            <p className="fd-footer-desc">
              Your trusted partner for Next Generation NCLEX-RN prep, IELTS coaching, international
              nursing board registrations, visas, and travel bookings.
            </p>
          </div>

          <div>
            <h3>Explore</h3>
            <ul className="fd-footer-list">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/services">Services</Link></li>
              <li><Link to="/team">Our Team</Link></li>
              <li><Link to="/enroll">Subscription Plans</Link></li>
              <li><Link to="/auth">Student / Admin Login</Link></li>
            </ul>
          </div>

          <div>
            <h3>Key Services</h3>
            <ul className="fd-footer-list">
              <li><Link to="/services">IELTS Coaching</Link></li>
              <li><Link to="/services">College of Nurses (Canada)</Link></li>
              <li><Link to="/services">US Board of Nurses &amp; CGFNS</Link></li>
              <li><Link to="/services">South Africa &amp; Global Visas</Link></li>
              <li><Link to="/services">Travel &amp; Flight Bookings</Link></li>
            </ul>
          </div>

          <div>
            <h3>Contact Us</h3>
            <ul className="fd-footer-list">
              <li>{SITE_CONTACT.whatsappDisplay}</li>
              <li>{SITE_CONTACT.email}</li>
              <li>{SITE_CONTACT.officeLocation}</li>
            </ul>
          </div>
        </div>

        <div className="container fd-footer-bottom">
          <p className="disclaimer">
            © {new Date().getFullYear()} {SITE_CONTACT.brandName}. NCLEX® and NCLEX-RN® are
            registered trademarks of NCSBN. POGI Academy is not affiliated with or endorsed by
            NCSBN. All practice questions are original educational materials and not clinical or
            legal immigration advice.
          </p>
        </div>
      </footer>
    </div>
  );
}
