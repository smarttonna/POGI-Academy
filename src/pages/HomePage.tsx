import { Link } from 'react-router-dom';
import { SERVICES, SITE_CONTACT, SUBSCRIPTION_PLANS, TEAM_MEMBERS } from '../config/siteConfig';
import { useAuth } from '../contexts/AuthContext';

export function HomePage() {
  const { user, hasActiveAccess, isAdmin } = useAuth();

  return (
    <div className="container stack-lg">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">POGI Academy · Global Nursing & Travel Hub</span>
          <h1>Pass NCLEX-RN. Register Abroad. Relocate with Confidence.</h1>
          <p className="lead">
            POGI Academy combines Next Generation NCLEX-RN exam preparation with end-to-end
            international nursing registration (Canada CNO, US BON, CGFNS), IELTS coaching, visa
            applications, travel & flight bookings, and immigration pathways.
          </p>
          <div className="hero-actions">
            {hasActiveAccess ? (
              <Link to="/practice" className="btn btn-primary btn-lg">
                Open NCLEX-RN Portal
              </Link>
            ) : (
              <Link to="/enroll" className="btn btn-primary btn-lg">
                View Paid NCLEX Plans
              </Link>
            )}
            <Link to="/services" className="btn btn-secondary btn-lg">
              Explore All 8 Services
            </Link>
            {!user && (
              <Link to="/auth" className="btn btn-ghost btn-lg">
                Student / Admin Login
              </Link>
            )}
            {isAdmin && (
              <Link to="/admin" className="btn btn-warn btn-lg">
                Admin Dashboard
              </Link>
            )}
          </div>
        </div>

        <div className="hero-card" aria-label="POGI Academy overview">
          <h2>Why Nurses Choose POGI Academy</h2>
          <dl className="stat-grid">
            <div>
              <dt>Exam Prep</dt>
              <dd>NGN</dd>
            </div>
            <div>
              <dt>Core Services</dt>
              <dd>{SERVICES.length}</dd>
            </div>
            <div>
              <dt>Access Plans</dt>
              <dd>30–180d</dd>
            </div>
            <div>
              <dt>Target Bank</dt>
              <dd>3,000+</dd>
            </div>
          </dl>
          <p className="muted small">
            Paid student portal with IP-protected account security, RN-reviewed rationales, and
            dedicated Nigerian & International payment options.
          </p>
        </div>
      </section>

      <section className="stack-md">
        <div className="section-head">
          <div>
            <h2>Our Services</h2>
            <p className="muted">Everything you need from exam prep to international licensure and travel.</p>
          </div>
          <Link to="/services" className="btn btn-secondary btn-sm">
            View all & inquire →
          </Link>
        </div>
        <div className="feature-grid">
          {SERVICES.map((svc) => (
            <article key={svc.id} className="card">
              <span className="tag">{svc.category}</span>
              <h3 style={{ marginTop: '0.5rem' }}>{svc.title}</h3>
              <p>{svc.summary}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="stack-md">
        <div className="section-head">
          <div>
            <h2>NCLEX-RN Paid Subscription Plans</h2>
            <p className="muted">
              Flexible 30-day to 180-day subscriptions modeled on global NCLEX standards. No free tier.
            </p>
          </div>
          <Link to="/enroll" className="btn btn-primary btn-sm">
            Bank Details & Enroll →
          </Link>
        </div>
        <div className="plans-grid">
          {SUBSCRIPTION_PLANS.map((plan) => (
            <article key={plan.id} className="card plan-card">
              <div className="plan-head">
                <h3>{plan.name}</h3>
                {plan.badge && <span className="badge badge-accent">{plan.badge}</span>}
              </div>
              <div className="plan-price">
                <strong>₦{plan.priceNGN.toLocaleString()}</strong>
                <span> · ${plan.priceUSD} USD</span>
              </div>
              <p className="muted small">{plan.durationDays} days full NGN question bank access</p>
              <Link to="/enroll" className="btn btn-secondary btn-sm">
                Subscribe
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="stack-md">
        <div className="section-head">
          <div>
            <h2>Meet Our Team</h2>
            <p className="muted">Led by Registered Nurses, IELTS educators, and global mobility advisors.</p>
          </div>
          <Link to="/team" className="btn btn-secondary btn-sm">
            Full biographies →
          </Link>
        </div>
        <div className="team-grid">
          {TEAM_MEMBERS.map((m) => (
            <article key={m.id} className="card team-card">
              <div className="team-card-head">
                <div className="team-avatar" aria-hidden="true">
                  {m.initials}
                </div>
                <div>
                  <h3 style={{ margin: 0 }}>{m.name}</h3>
                  <div className="team-creds">{m.credentials}</div>
                  <div className="team-role">{m.role}</div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="card cta-banner">
        <div>
          <h2>Questions about licensing, visas, or NCLEX enrollment?</h2>
          <p className="muted">
            Reach us at <strong>{SITE_CONTACT.email}</strong> or WhatsApp{' '}
            <strong>{SITE_CONTACT.whatsappDisplay}</strong> ({SITE_CONTACT.officeLocation}).
          </p>
        </div>
        <div className="hero-actions">
          <Link to="/services#service-inquiry" className="btn btn-primary">
            Book a Consultation
          </Link>
          <Link to="/enroll" className="btn btn-secondary">
            Enroll Now
          </Link>
        </div>
      </section>
    </div>
  );
}
