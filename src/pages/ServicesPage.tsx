import { useRef, useState } from 'react';
import { ServiceIcon } from '../components/Icons';
import { SERVICES, SITE_CONTACT, type ServiceItem } from '../config/siteConfig';
import { submitServiceInquiry } from '../lib/store';

const CATEGORIES: ('All' | ServiceItem['category'])[] = [
  'All',
  'Exam Prep',
  'Nursing Registration',
  'Travel & Visa',
  'Immigration',
];

export function ServicesPage() {
  const [category, setCategory] = useState<'All' | ServiceItem['category']>('All');
  const [selectedService, setSelectedService] = useState(SERVICES[0].id);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('Nigeria');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const formRef = useRef<HTMLElement | null>(null);

  const visibleServices =
    category === 'All' ? SERVICES : SERVICES.filter((s) => s.category === category);

  const countFor = (cat: 'All' | ServiceItem['category']) =>
    cat === 'All' ? SERVICES.length : SERVICES.filter((s) => s.category === cat).length;

  const handleSelectAndScroll = (serviceId: string) => {
    setSelectedService(serviceId);
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setBusy(true);
    try {
      const svc = SERVICES.find((s) => s.id === selectedService) ?? SERVICES[0];
      await submitServiceInquiry({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        country: country.trim(),
        serviceId: svc.id,
        serviceTitle: svc.title,
        message: message.trim(),
      });
      setFeedback({
        type: 'ok',
        text: `Thank you, ${name.trim()}! Your inquiry for "${svc.title}" has been received. Our team will reach out shortly.`,
      });
      setName('');
      setEmail('');
      setPhone('');
      setMessage('');
    } catch (err) {
      setFeedback({
        type: 'err',
        text:
          err instanceof Error
            ? err.message
            : 'Could not submit right now. Please message us on WhatsApp.',
      });
    } finally {
      setBusy(false);
    }
  };

  const activeServiceObj = SERVICES.find((s) => s.id === selectedService) ?? SERVICES[0];

  return (
    <div className="stack-xl">
      {/* Full-bleed Ice-Mint Services Hero */}
      <section className="fd-page-hero">
        <div className="container fd-page-hero-grid">
          <div className="stack-md">
            <div>
              <span className="eyebrow">Global Nursing, Travel &amp; Immigration</span>
              <h1 className="serif-heading fd-page-title">
                Our Specialized <span className="aqua-text">Services</span>
              </h1>
              <p className="lead" style={{ marginBottom: 0 }}>
                From IELTS coaching and international nursing registrations (Canada CNO, US BON,
                CGFNS) to South Africa visas, flight &amp; travel bookings, and legal immigration
                pathways—every step handled with care.
              </p>
            </div>

            <div className="filter-pills" role="group" aria-label="Filter services by category">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`pill-btn ${category === cat ? 'active' : ''}`}
                  onClick={() => setCategory(cat)}
                >
                  {cat} ({countFor(cat)})
                </button>
              ))}
            </div>
          </div>

          <div className="fd-page-hero-visual">
            <img
              src="/images/photo-consultation.jpg"
              alt="POGI Academy nurse advisors consulting with international nursing candidates"
            />
          </div>
        </div>
      </section>

      {/* Balanced 2-Column Services Grid */}
      <section className="container stack-md" aria-label="POGI Academy Services">
        <div className="services-grid-2col">
          {visibleServices.map((svc, idx) => (
            <article key={svc.id} className="card service-card-v2">
              <div className="service-card-photo-wrap">
                <img src={svc.image} alt={svc.title} className="service-card-photo" loading="lazy" />
                <span className="service-photo-badge">0{idx + 1}</span>
              </div>
              <div className="service-card-inner">
                <div className="service-card-top">
                  <div className="service-card-icon-wrap">
                    <div className="service-icon-box">
                      <ServiceIcon id={svc.id} />
                    </div>
                    <span className="tag">{svc.category}</span>
                  </div>
                </div>

                <div className="service-card-body">
                  <h2>{svc.title}</h2>
                  <p className="muted">{svc.summary}</p>
                  <ul className="fd-aqua-list fd-aqua-list-sm">
                    {svc.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>

                <div className="service-card-foot">
                  <button
                    type="button"
                    className="btn btn-secondary btn-pill btn-sm"
                    onClick={() => handleSelectAndScroll(svc.id)}
                  >
                    Inquire about this service →
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Consultation & Booking Form Section */}
      <section id="service-inquiry" ref={formRef} className="fd-soft-band scroll-anchor">
        <div className="container inquiry-split">
          <div className="card inquiry-aside stack-md">
            <img
              src="/images/photo-travel-visa.jpg"
              alt="Global flight and visa support"
              className="inquiry-img"
              loading="lazy"
            />
            <div>
              <h2 className="serif-heading" style={{ marginTop: 0 }}>
                Need Personalized <span className="aqua-text">Guidance?</span>
              </h2>
              <p className="muted" style={{ marginBottom: 0 }}>
                Whether you&apos;re starting CGFNS, applying to the College of Nurses of Ontario,
                booking your South Africa exam trip, or exploring an immigration pathway, our
                advisors will map out your exact checklist and timeline.
              </p>
            </div>
            <div className="contact-box">
              <div>
                <strong>Email:</strong> {SITE_CONTACT.email}
              </div>
              <div>
                <strong>WhatsApp:</strong> {SITE_CONTACT.whatsappDisplay}
              </div>
              <div>
                <strong>Office:</strong> {SITE_CONTACT.officeLocation}
              </div>
            </div>
            <a
              href={SITE_CONTACT.whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary btn-pill"
            >
              Chat with Us on WhatsApp
            </a>
          </div>

          <div className="card stack-md">
            <div>
              <span className="eyebrow">Selected: {activeServiceObj.title}</span>
              <h2 className="serif-heading" style={{ margin: '0.5rem 0 0.25rem' }}>
                Request a Consultation or Booking
              </h2>
              <p className="muted" style={{ margin: 0 }}>
                Fill out the form below and our team will respond promptly.
              </p>
            </div>

            {feedback && (
              <div className={feedback.type === 'ok' ? 'alert-good' : 'alert-error'} role="status">
                {feedback.text}
              </div>
            )}

            <form className="stack-sm" onSubmit={handleSubmit}>
              <div className="form-two-col">
                <div className="field">
                  <label htmlFor="inq-name">Full name</label>
                  <input
                    id="inq-name"
                    type="text"
                    required
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="inq-email">Email address</label>
                  <input
                    id="inq-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-two-col">
                <div className="field">
                  <label htmlFor="inq-phone">Phone / WhatsApp number</label>
                  <input
                    id="inq-phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    placeholder="+234…"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="inq-country">Current country</label>
                  <input
                    id="inq-country"
                    type="text"
                    required
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="inq-service">Service needed</label>
                <select
                  id="inq-service"
                  className="select-input"
                  value={selectedService}
                  onChange={(e) => setSelectedService(e.target.value)}
                >
                  {SERVICES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="inq-msg">Details (target dates, destination, or questions)</label>
                <textarea
                  id="inq-msg"
                  rows={4}
                  required
                  placeholder="Share your goals, preferred exam/travel dates, or current stage…"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary btn-pill btn-lg" disabled={busy}>
                  {busy ? 'Sending…' : 'Submit Service Inquiry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
