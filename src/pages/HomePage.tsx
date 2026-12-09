import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ServiceIcon } from '../components/Icons';
import {
  SERVICES,
  SITE_CONTACT,
  SUBSCRIPTION_PLANS,
  TEAM_MEMBERS,
} from '../config/siteConfig';
import { useAuth } from '../contexts/AuthContext';
import { useStartPlan } from '../lib/planFlow';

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

const GUIDES = [
  {
    tag: 'NCLEX-RN NGN',
    date: 'Updated 2026',
    title: 'How Next Generation NCLEX-RN Partial Credit (+/−) Scoring Works',
    image: '/images/photo-nclex-study.jpg',
    author: 'Nurse Chioma Okafor',
    avatar: '/images/team-1.jpg',
    to: '/plans',
  },
  {
    tag: 'Global Licensure',
    date: 'Pathway Guide',
    title: 'Step-by-Step Checklist for Canada CNO, US BON & CGFNS Verification',
    image: '/images/photo-licensure.jpg',
    author: 'David Mensah',
    avatar: '/images/team-4.jpg',
    to: '/services',
  },
  {
    tag: 'Visas & Travel',
    date: 'Exam Travel',
    title: 'Planning Your South Africa NCLEX Exam Visa, Flight & Hotel Smoothly',
    image: '/images/photo-travel-visa.jpg',
    author: 'Amina Bello',
    avatar: '/images/team-3.jpg',
    to: '/services#service-inquiry',
  },
];

export function HomePage() {
  const { user, hasActiveAccess, isAdmin } = useAuth();
  const navigate = useNavigate();
  const startPlan = useStartPlan();

  const [quickGoal, setQuickGoal] = useState('nclex');
  const [quickDestination, setQuickDestination] = useState('Canada (CNO)');
  const [quickService, setQuickService] = useState(SERVICES[0].title);

  const handleQuickAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickGoal === 'nclex') {
      navigate(hasActiveAccess ? '/practice' : '/plans');
    } else {
      navigate('/services#service-inquiry');
    }
  };

  return (
    <div className="stack-xl">
      {/* Pure White Hero + Quick-Booking Bar */}
      <section className="fd-hero">
        <div className="container fd-hero-inner">
          <div className="fd-hero-grid">
            <div className="fd-hero-copy">
              <span className="pill-mint">POGI ACADEMY · NCLEX-RN &amp; GLOBAL MOBILITY</span>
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
                  <Link to="/plans" className="btn btn-primary btn-pill btn-lg">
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

      {/* Clean 4-Metric Trust Strip (inspired by reference top bar) */}
      <section className="container">
        <div className="bento-stats-bar" aria-label="POGI Academy highlights">
          <div className="bento-stat">
            <strong>3,000+</strong>
            <span>Target NCLEX-RN Bank</span>
          </div>
          <div className="bento-stat">
            <strong>95%</strong>
            <span>Exam Readiness Focus</span>
          </div>
          <div className="bento-stat">
            <strong>8+</strong>
            <span>Nursing &amp; Travel Services</span>
          </div>
          <div className="bento-stat">
            <strong>30–180d</strong>
            <span>Flexible Paid Plans</span>
          </div>
        </div>
      </section>

      {/* Signature Asymmetric Bento Showcase */}
      <section className="container">
        <div className="bento-showcase">
          <div className="bento-main-card">
            <img
              src="/images/photo-nclex-study.jpg"
              alt="Nursing student practicing Next Generation NCLEX-RN questions"
              className="bento-main-img"
            />
            <div className="bento-main-overlay" />
            <div className="bento-top-title">
              <h2>WE OFFER PRO NCLEX-RN &amp; GLOBAL PREP</h2>
            </div>
            <div className="bento-bottom-bar">
              <div className="bento-pill-stat">
                <span>NGN Item Types:</span>
                <strong>All 7 Formats</strong>
              </div>
              <Link to="/plans" className="bento-cta-pill">
                <span>Get Started</span>
                <span className="bento-arrow" aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>

          <div className="bento-side-col">
            <div className="bento-trust-card">
              <div className="bento-trust-copy">
                <h3>Trusted &amp; RN-Reviewed</h3>
                <p>Every question &amp; rationale verified by a Registered Nurse.</p>
              </div>
              <img
                src="/images/team-1.jpg"
                alt="Lead RN Educator"
                className="bento-trust-img"
                loading="lazy"
              />
            </div>

            <div className="bento-accuracy-card">
              <div className="bento-accuracy-num">
                <strong>99%</strong>
                <span>NCSBN Aligned</span>
              </div>
              <p>Unfolding Case Studies, Bow-Tie, Matrix, Cloze &amp; Partial Credit Scoring</p>
            </div>
          </div>
        </div>
      </section>

      {/* Explore Our 8 Specialized Services — Crisp 4x2 Numbered Grid */}
      <section className="container stack-md">
        <div className="bento-section-head">
          <div>
            <span className="pill-mint">SERVICES</span>
            <h2 className="serif-heading fd-section-title">
              Explore Our <span className="aqua-text">8 Specialized Services</span>
            </h2>
          </div>
          <p className="muted bento-section-sub">
            POGI Academy offers end-to-end nursing exam prep, international board registrations,
            visas, flights, and legal immigration pathways.
          </p>
        </div>

        <div className="dept-grid-4x2">
          {SERVICES.map((svc, idx) => (
            <Link
              key={svc.id}
              to="/services"
              className={`dept-card ${idx === 0 ? 'dept-card-featured' : ''}`}
            >
              <div className="dept-card-top">
                <span className="dept-num">0{idx + 1}</span>
                <span className="dept-icon">
                  <ServiceIcon id={svc.id} />
                </span>
              </div>
              <h3>{svc.title}</h3>
              <p>{svc.summary}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Meet Our Specialized Team — Elevated Portrait Showcase */}
      <section className="container stack-md">
        <div className="bento-section-head">
          <div>
            <span className="pill-mint">OUR TEAM</span>
            <h2 className="serif-heading fd-section-title">
              Meet Our Specialized <span className="aqua-text">Nursing &amp; Advisory Team</span>
            </h2>
          </div>
          <p className="muted bento-section-sub">
            From Registered Nurse educators to IELTS coaches and global travel advisors—dedicated to
            your success.
          </p>
        </div>

        <div className="team-showcase-grid">
          {TEAM_MEMBERS.map((m, idx) => (
            <article
              key={m.id}
              className={`team-showcase-card ${idx === 0 ? 'team-showcase-featured' : ''}`}
            >
              <div className="team-showcase-photo-wrap">
                <img src={m.photo} alt={m.name} className="team-photo" loading="lazy" />
              </div>
              <div className="team-showcase-footer">
                <h3>{m.name}</h3>
                <div className="team-creds">{m.credentials}</div>
                <div className="team-role">{m.role}</div>
                <Link to="/team" className="btn-link small" style={{ marginTop: '0.35rem', display: 'inline-block' }}>
                  Read biography →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Why Choose POGI Academy — Split Section + Clustered Circular Portraits */}
      <section className="container">
        <div className="fd-why-grid">
          <div className="stack-md">
            <div>
              <span className="pill-mint">WHY POGI ACADEMY</span>
              <h2 className="serif-heading fd-section-title">
                Why Choose Our Qualified <span className="aqua-underline">RN Team?</span>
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
              <Link to="/plans" className="btn btn-primary btn-pill">
                View Subscription Plans
              </Link>
              <Link to="/services#service-inquiry" className="btn btn-secondary btn-pill">
                Book Consultation
              </Link>
            </div>
          </div>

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

      {/* Paid Subscription Plans */}
      <section className="container stack-md">
        <div className="bento-section-head">
          <div>
            <span className="pill-mint">PAID ACCESS · NO FREE TIER</span>
            <h2 className="serif-heading fd-section-title">
              NCLEX-RN <span className="aqua-text">Subscription Plans</span>
            </h2>
          </div>
          <Link to="/plans" className="btn btn-primary btn-pill btn-sm">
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
              <button
                type="button"
                onClick={() => startPlan(plan.id)}
                className={`btn btn-pill btn-sm ${plan.badge === 'Most Popular' ? 'btn-primary' : 'btn-secondary'}`}
              >
                Subscribe Now
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* Editorial Guides / Frontlines Section (3-Column Photo Cards) */}
      <section className="container stack-md">
        <div className="bento-section-head">
          <div>
            <span className="pill-mint">RESOURCES &amp; GUIDES</span>
            <h2 className="serif-heading fd-section-title">
              Latest from <span className="aqua-text">POGI Academy</span>
            </h2>
          </div>
          <p className="muted bento-section-sub">
            Practical guides on Next Generation NCLEX scoring, international nursing registrations,
            and stress-free exam travel.
          </p>
        </div>

        <div className="guides-grid">
          {GUIDES.map((g) => (
            <Link key={g.title} to={g.to} className="card guide-card">
              <div className="guide-photo-wrap">
                <img src={g.image} alt={g.title} loading="lazy" />
              </div>
              <div className="guide-body">
                <div className="guide-meta">
                  <span className="tag">{g.tag}</span>
                  <span className="muted small">{g.date}</span>
                </div>
                <h3>{g.title}</h3>
                <div className="guide-author">
                  <img src={g.avatar} alt={g.author} loading="lazy" />
                  <span>{g.author}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Student Feedback / Testimonials */}
      <section className="container stack-md">
        <div className="fd-center-head">
          <span className="pill-mint">TESTIMONIALS</span>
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
            <Link to="/plans" className="btn btn-primary btn-pill btn-lg">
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
