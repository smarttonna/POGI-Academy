import { useState } from 'react';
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

  const visibleServices =
    category === 'All' ? SERVICES : SERVICES.filter((s) => s.category === category);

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

  return (
    <div className="container stack-lg">
      <section className="page-hero">
        <div className="page-hero-copy">
          <span className="eyebrow">Global Nursing, Travel &amp; Immigration</span>
          <h1 className="serif-heading">
            Our Specialized <span className="aqua-text">Services</span>
          </h1>
          <p className="lead">
            From IELTS coaching and international nursing registrations (Canada CNO, US BON, CGFNS)
            to South Africa visas, flight &amp; travel bookings, and legal immigration pathways—we
            handle every step with precision.
          </p>
          <div className="filter-pills" role="group" aria-label="Filter services by category">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`pill-btn ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        <div className="page-hero-media">
          <img
            src="/images/pathway-licensure.svg"
            alt="International nursing licensure and global travel pathways"
          />
        </div>
      </section>

      <section className="services-grid" aria-label="POGI Academy Services">
        {visibleServices.map((svc) => (
          <article key={svc.id} className="card service-card stack-sm">
            <div className="service-card-top">
              <div className="service-icon-box">
                <ServiceIcon id={svc.id} />
              </div>
              <span className="tag">{svc.category}</span>
            </div>
            <h2>{svc.title}</h2>
            <p className="muted">{svc.summary}</p>
            <ul className="check-list">
              {svc.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            <div className="service-card-foot">
              <a
                href="#service-inquiry"
                className="btn btn-secondary btn-sm"
                onClick={() => setSelectedService(svc.id)}
              >
                Inquire about this service →
              </a>
            </div>
          </article>
        ))}
      </section>

      <section id="service-inquiry" className="inquiry-split">
        <div className="card inquiry-aside stack-md">
          <img
            src="/images/pathway-travel.svg"
            alt="Global flight and visa support"
            className="inquiry-img"
            loading="lazy"
          />
          <div>
            <h2>Need Personalized Guidance?</h2>
            <p className="muted">
              Whether you're starting CGFNS, applying to the College of Nurses of Ontario, booking
              your South Africa exam trip, or planning an immigration pathway, our advisors will
              map out your exact checklist and timeline.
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
        </div>

        <div className="card stack-md">
          <div>
            <h2>Request a Consultation or Booking</h2>
            <p className="muted">Fill out the form below and our team will respond promptly.</p>
          </div>

          {feedback && (
            <div className={feedback.type === 'ok' ? 'alert-good' : 'alert-error'} role="status">
              {feedback.text}
            </div>
          )}

          <form className="stack-sm" onSubmit={handleSubmit}>
            <div className="two-col">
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

            <div className="two-col">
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
              <button type="submit" className="btn btn-primary btn-lg" disabled={busy}>
                {busy ? 'Sending…' : 'Submit Service Inquiry'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
