import { useState } from 'react';
import { SERVICES, SITE_CONTACT } from '../config/siteConfig';
import { submitServiceInquiry } from '../lib/store';

export function ServicesPage() {
  const [selectedService, setSelectedService] = useState(SERVICES[0].id);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('Nigeria');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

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
      <div className="page-head">
        <span className="eyebrow">Global Nursing, Travel & Immigration</span>
        <h1>Our Services</h1>
        <p className="muted">
          Beyond NCLEX-RN exam preparation, POGI Academy supports nurses and travelers through every
          milestone—from IELTS and international board registrations to visas, flights, and
          relocation pathways.
        </p>
      </div>

      <section className="services-grid" aria-label="POGI Academy Services">
        {SERVICES.map((svc) => (
          <article key={svc.id} className="card service-card stack-sm">
            <span className="tag">{svc.category}</span>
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
                Inquire about this service
              </a>
            </div>
          </article>
        ))}
      </section>

      <section id="service-inquiry" className="card narrow-card stack-md">
        <div>
          <h2>Request a Consultation or Booking</h2>
          <p className="muted">
            Tell us which service you need and our advisory team will contact you via email or
            WhatsApp ({SITE_CONTACT.whatsappDisplay}).
          </p>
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
      </section>
    </div>
  );
}
