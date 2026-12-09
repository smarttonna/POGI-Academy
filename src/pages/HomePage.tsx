import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ServiceIcon } from '../components/Icons';
import {
  PATHWAY_STAGES,
  SERVICES,
  SITE_CONTACT,
  SUBSCRIPTION_PLANS,
  TEAM_MEMBERS,
} from '../config/siteConfig';
import { useAuth } from '../contexts/AuthContext';

const TESTIMONIALS = [
  {
    name: 'Chidinma E., RN',
    location: 'Passed NCLEX-RN · Ontario (CNO)',
    avatar: '/images/team-1.jpg',
    quote:
      'The NGN unfolding case studies and RN-reviewed rationales built my clinical judgment fast. POGI Academy also guided my entire CNO registration smoothly.',
  },
  {
    name: 'Samuel O., RN',
    location: 'US Board of Nurses · CGFNS',
    avatar: '/images/team-4.jpg',
    quote:
      'From CGFNS verification to my South Africa NCLEX exam visa and flight booking, the team handled every detail without stress.',
  },
  {
    name: 'Blessing A., RN',
    location: 'IELTS Band 8.0 · UK Pathway',
    avatar: '/images/team-3.jpg',
    quote:
      'I jumped from Band 6.5 to 8.0 in IELTS Writing and Speaking after coaching with POGI Academy. Truly supportive mentors!',
  },
];

export function HomePage() {
  const { user, hasActiveAccess, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [quickGoal, setQuickGoal] = useState('nclex');
  const [quickDestination, setQuickDestination] = useState('Canada (CNO)');
  const [quickService, setQuickService] = useState(SERVICES[0].title);

  const handleQuickAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickGoal === 'nclex') {
      navigate(hasActiveAccess ? '/practice' : '/enroll');
    } else {
      navigate('/services#service-inquiry');
    }
  };

  return (
    <div className="stack-xl">
      {/* Signature Airy Ice-Mint Hero with Right Teal Panel */}
      <section className="fd-hero">
        <div className="fd-hero-teal-panel" aria-hidden="true" />
        <div className="container fd-hero-inner">
          <div className="fd-hero-grid">
            <div className="fd-hero-copy">
              <span className="eyebrow">POGI Academy · NCLEX-RN &amp; Global Mobility</span>
              <h1 className="serif-heading">
                Get Expert <span className="aqua-text">NCLEX-RN</span> &amp;{' '}
                <span className="aqua-text">Global Nursing</span> Guidance!
              </h1>
              <p className="lead">
                Our Registered Nurses and mobility advisors prepare you for Next Generation NCLEX-RN
                and IELTS, handle Canada CNO, US BON &amp; CGFNS registrations, and arrange South
                Africa visas, flights, and relocation pathways.
              </p>

              <div className="hero-actions">
                {hasActiveAccess ? (
                  <Link to="/practice" className="btn btn-primary btn-pill btn-lg">
                    Open NCLEX-RN Portal
                  </Link>
                ) : (
                  <Link to="/enroll" className="btn btn-primary btn-pill btn-lg">
                    View Paid NCLEX Plans
                  </Link>
                )}
                <Link to="/services" className="btn btn-secondary btn-pill btn-lg">
                  Explore 8 Services
                </Link>
                {!user && (
                  <Link to="/auth" className="btn btn-ghost btn-pill btn-lg">
                    Student / Admin Login
                  </Link>
                )}
                {isAdmin && (
                  <Link to="/admin" className="btn btn-warn btn-pill btn-lg">
                    Admin Dashboard
                  </Link>
                )}
              </div>
            </div>

            <div className="fd-hero-visual">
              <div className="fd-hero-portrait-frame">
                <img
                  src="/images/team-1.jpg"
                  alt="POGI Academy Lead Registered Nurse Educator"
                  className="fd-hero-portrait"
                />
              </div>
              <div className="fd-floating-badge fd-badge-top">
                <span className="dot-aqua" />
                <div>
                  <strong>NGN Clinical Portal</strong>
                  <small>7 Item Types · RN Rationales</small>
                </div>
              </div>
              <div className="fd-floating-badge fd-badge-bottom">
                <span className="badge-star">★ 4.9</span>
                <div>
                  <strong>Global Nurse Pathways</strong>
                  <small>Canada · US · UK · South Africa</small>
                </div>
              </div>
            </div>
          </div>

          {/* Floating Elevated Quick-Booking / Consultation Bar */}
          <form className="fd-booking-bar" onSubmit={handleQuickAction} aria-label="Quick start finder">
            <div className="fd-booking-field">
              <label htmlFor="qb-goal">Pathway</label>
              <select
                id="qb-goal"
                value={quickGoal}
                onChange={(e) => setQuickGoal(e.target.value)}
              >
                <option value="nclex">NCLEX-RN Question Bank</option>
                <option value="service">Licensure / Visa / Travel Service</option>
              </select>
            </div>

            <div className="fd-booking-divider" aria-hidden="true" />

            <div className="fd-booking-field">
              <label htmlFor="qb-dest">Target Destination</label>
              <select
                id="qb-dest"
                value={quickDestination}
                onChange={(e) => setQuickDestination(e.target.value)}
              >
                <option>Canada (CNO / NNAS)</option>
                <option>United States (BON / CGFNS)</option>
                <option>South Africa (Exam Visa)</option>
                <option>United Kingdom / Global</option>
              </select>
            </div>

            <div className="fd-booking-divider" aria-hidden="true" />

            <div className="fd-booking-field">
              <label htmlFor="qb-svc">Service</label>
              <select
                id="qb-svc"
                value={quickService}
                onChange={(e) => setQuickService(e.target.value)}
              >
                {SERVICES.map((s) => (
                  <option key={s.id}>{s.title}</option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn btn-primary btn-pill fd-booking-btn">
              Get Started
            </button>
          </form>
        </div>
      </section>

      {/* Why Choose POGI Academy — Split Section + Clustered Circular Portraits */}
      <section className="container">
        <div className="fd-why-grid">
          <div className="stack-md">
            <div>
              <h2 className="serif-heading fd-section-title">
                Why Choose
                <br />
                Our Qualified <span className="aqua-underline">RN Team?</span>
              </h2>
              <p className="muted" style={{ marginTop: '0.75rem' }}>
                We pair rigorous Next Generation NCLEX-RN exam preparation with hands-on
                international nursing registration, visa processing, and travel logistics—all
                under one roof.
              </p>
            </div>

            <ul className="fd-aqua-list">
              <li>Next Generation NCLEX-RN Question Bank (target 3,000+ items)</li>
              <li>Unfolding Case Studies, Bow-Tie, Matrix, Cloze &amp; SATA Scoring</li>
              <li>Canada CNO, US Board of Nurses &amp; CGFNS Registration Support</li>
              <li>IELTS Band 7.0+ Coaching, Visas, Flights &amp; Immigration Pathways</li>
              <li>IP-Protected Student Portal with Nigerian &amp; International Plans</li>
            </ul>

            <div className="hero-actions">
              <Link to="/team" className="btn btn-primary btn-pill">
                Meet Our Team
              </Link>
              <Link to="/enroll" className="btn btn-secondary btn-pill">
                View Subscription Plans
              </Link>
            </div>
          </div>

          {/* Clustered Circular Portrait Collage */}
          <div className="fd-circle-collage" aria-label="POGI Academy nursing and advisory team">
            <div className="fd-circle-arc" aria-hidden="true" />
            <div className="fd-circle fd-circle-main">
              <img src="/images/team-1.jpg" alt="Nurse Chioma Okafor, RN" loading="lazy" />
            </div>
            <div className="fd-circle fd-circle-top">
              <img src="/images/team-4.jpg" alt="David Mensah, Global Mobility Advisor" loading="lazy" />
            </div>
            <div className="fd-circle fd-circle-left">
              <img src="/images/team-3.jpg" alt="Amina Bello, Head of IELTS Coaching" loading="lazy" />
            </div>
            <div className="fd-circle fd-circle-bottom">
              <img src="/images/team-2.jpg" alt="Dr. Tunde Adeyemi, RN, PhD" loading="lazy" />
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Visual Pathway */}
      <section className="fd-soft-band">
        <div className="container stack-md">
          <div className="section-head">
            <div>
              <span className="eyebrow">Step-by-Step Roadmap</span>
              <h2 className="serif-heading fd-section-title">
                From Exam Prep to <span className="aqua-text">International Practice</span>
              </h2>
            </div>
          </div>

          <div className="pathway-grid">
            {PATHWAY_STAGES.map((stage) => (
              <article key={stage.step} className="card pathway-card">
                <div className="pathway-media">
                  <img src={stage.image} alt={stage.imageAlt} loading="lazy" />
                  <span className="pathway-step">Step {stage.step}</span>
                </div>
                <div className="pathway-body">
                  <h3>{stage.title}</h3>
                  <p className="muted">{stage.description}</p>
                  <Link to={stage.ctaTo} className="btn-link">
                    {stage.ctaLabel} →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* All 8 Services */}
      <section className="container stack-md">
        <div className="section-head">
          <div>
            <span className="eyebrow">Complete Nursing &amp; Travel Suite</span>
            <h2 className="serif-heading fd-section-title">
              Provide the <span className="aqua-text">Best Services</span> for Every Nurse
            </h2>
          </div>
          <Link to="/services" className="btn btn-primary btn-pill btn-sm">
            View All &amp; Inquire →
          </Link>
        </div>

        <div className="feature-grid">
          {SERVICES.map((svc) => (
            <article key={svc.id} className="card service-mini-card">
              <div className="service-icon-box">
                <ServiceIcon id={svc.id} />
              </div>
              <span className="tag">{svc.category}</span>
              <h3>{svc.title}</h3>
              <p>{svc.summary}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Paid Subscription Plans */}
      <section className="fd-soft-band">
        <div className="container stack-md">
          <div className="section-head">
            <div>
              <span className="eyebrow">Paid Subscriptions · No Free Tier</span>
              <h2 className="serif-heading fd-section-title">
                NCLEX-RN <span className="aqua-text">Subscription Plans</span>
              </h2>
              <p className="muted">
                Flexible 30-day to 180-day access windows with Nigerian (NGN) and International
                (USD/GBP) bank payment details.
              </p>
            </div>
            <Link to="/enroll" className="btn btn-primary btn-pill btn-sm">
              Bank Details &amp; Enroll →
            </Link>
          </div>

          <div className="plans-grid">
            {SUBSCRIPTION_PLANS.map((plan) => (
              <article
                key={plan.id}
                className={`card plan-card ${plan.badge === 'Most Popular' ? 'plan-featured' : ''}`}
              >
                <div className="plan-head">
                  <h3>{plan.name}</h3>
                  {plan.badge && <span className="badge badge-accent">{plan.badge}</span>}
                </div>
                <div className="plan-price">
                  <strong>₦{plan.priceNGN.toLocaleString()}</strong>
                  <span> · ${plan.priceUSD} USD</span>
                </div>
                <p className="muted small">{plan.durationDays} days full NGN question bank access</p>
                <Link
                  to="/enroll"
                  className={`btn btn-pill btn-sm ${plan.badge === 'Most Popular' ? 'btn-primary' : 'btn-secondary'}`}
                >
                  Subscribe Now
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Student Feedback / Testimonials (matching reference layout) */}
      <section className="container">
        <div className="fd-values-grid">
          <div className="stack-md">
            <span className="eyebrow">Our Stellar Values</span>
            <h2 className="serif-heading fd-section-title">
              Personal Mentorship for Every <span className="aqua-text">Step Abroad</span>
            </h2>
            <p className="muted">
              We treat every nurse like family—pairing clinical exam rigor with transparent,
              step-by-step support for IELTS, Canada CNO, US BON, CGFNS, South Africa exam visas,
              and relocation travel.
            </p>
            <div className="hero-actions">
              <Link to="/services#service-inquiry" className="btn btn-primary btn-pill">
                Contact Our Advisors
              </Link>
            </div>
          </div>
          <div className="fd-values-photos">
            <img
              src="/images/photo-consultation.jpg"
              alt="Nurse advisor consulting with a student"
              className="fd-values-img-main"
              loading="lazy"
            />
            <img
              src="/images/photo-ielts.jpg"
              alt="IELTS coaching session for nurses"
              className="fd-values-img-sub"
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* Student Feedback / Testimonials (matching reference layout) */}
      <section className="container stack-md">
        <div className="fd-center-head">
          <h2 className="serif-heading fd-section-title">
            Read feedback about our services
            <br />
            and <span className="aqua-text">wonderful team!</span>
          </h2>
          <p className="muted">
            We guide every student like family—from first practice question to international board
            approval.
          </p>
        </div>

        <div className="fd-testimonials-grid">
          {TESTIMONIALS.map((t) => (
            <article key={t.name} className="card fd-testimonial-card">
              <img src={t.avatar} alt={t.name} className="fd-testimonial-avatar" loading="lazy" />
              <h3>{t.name}</h3>
              <div className="fd-stars" aria-label="5 out of 5 stars">
                ★★★★★
              </div>
              <p className="muted small">{t.quote}</p>
              <span className="tag">{t.location}</span>
            </article>
          ))}
        </div>
      </section>

      {/* Team Preview */}
      <section className="container stack-md">
        <div className="section-head">
          <div>
            <span className="eyebrow">Our Leadership</span>
            <h2 className="serif-heading fd-section-title">
              Meet Our <span className="aqua-text">Wonderful Team</span>
            </h2>
          </div>
          <Link to="/team" className="btn btn-secondary btn-pill btn-sm">
            Full Biographies →
          </Link>
        </div>

        <div className="team-grid">
          {TEAM_MEMBERS.map((m) => (
            <article key={m.id} className="card team-portrait-card">
              <div className="team-photo-wrap">
                <img src={m.photo} alt={m.name} className="team-photo" loading="lazy" />
              </div>
              <div className="team-portrait-body">
                <h3>{m.name}</h3>
                <div className="team-creds">{m.credentials}</div>
                <div className="team-role">{m.role}</div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Contact / Consultation CTA */}
      <section className="container">
        <div className="card cta-banner cta-rich">
          <div>
            <h2 className="serif-heading">Ready to start your NCLEX-RN or global nursing pathway?</h2>
            <p>
              Reach our team at <strong>{SITE_CONTACT.email}</strong> or WhatsApp{' '}
              <strong>{SITE_CONTACT.whatsappDisplay}</strong> ({SITE_CONTACT.officeLocation}).
            </p>
          </div>
          <div className="hero-actions">
            <Link to="/enroll" className="btn btn-primary btn-pill btn-lg">
              Subscribe to NCLEX-RN
            </Link>
            <Link to="/services#service-inquiry" className="btn btn-outline-light btn-pill btn-lg">
              Book Consultation
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
