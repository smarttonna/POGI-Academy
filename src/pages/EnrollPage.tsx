import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  INTERNATIONAL_ACCOUNTS,
  NIGERIAN_ACCOUNTS,
  SITE_CONTACT,
  SUBSCRIPTION_PLANS,
} from '../config/siteConfig';
import { useAuth } from '../contexts/AuthContext';
import { submitPaymentProof } from '../lib/store';
import type { PlanId } from '../types';

export function EnrollPage() {
  const { user, profile } = useAuth();
  const [regionTab, setRegionTab] = useState<'NG' | 'INTL'>('NG');
  const [planId, setPlanId] = useState<PlanId>('60d');
  const [bankUsed, setBankUsed] = useState(NIGERIAN_ACCOUNTS[0].bankName);
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');
  const [copied, setCopied] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const accounts = regionTab === 'NG' ? NIGERIAN_ACCOUNTS : INTERNATIONAL_ACCOUNTS;
  const activePlan = SUBSCRIPTION_PLANS.find((p) => p.id === planId) ?? SUBSCRIPTION_PLANS[1];

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(label);
      window.setTimeout(() => setCopied(''), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;
    setFeedback(null);
    setBusy(true);
    try {
      await submitPaymentProof({
        uid: user.uid,
        email: profile.email,
        studentName: profile.displayName,
        planId: activePlan.id,
        planName: activePlan.name,
        durationDays: activePlan.durationDays,
        currency: regionTab === 'NG' ? 'NGN' : 'USD',
        amount: regionTab === 'NG' ? activePlan.priceNGN : activePlan.priceUSD,
        bankUsed,
        reference: reference.trim(),
        notes: notes.trim(),
      });
      setFeedback({
        type: 'ok',
        text: `Payment reference submitted for ${activePlan.name}! Our Admin team will verify your transfer and activate your student portal shortly.`,
      });
      setReference('');
      setNotes('');
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to submit payment proof.',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container stack-lg">
      <section className="page-hero">
        <div className="page-hero-copy">
          <span className="eyebrow">Paid Subscriptions Only · No Free Tier</span>
          <h1 className="serif-heading">
            NCLEX-RN <span className="aqua-text">Subscription Plans</span> &amp; Payment Details
          </h1>
          <p className="muted" style={{ marginBottom: 0 }}>
            Choose the access window that matches your exam date—modeled on global NCLEX prep
            standards. Make your bank transfer using the Nigerian or International account details
            below, then submit your payment reference for fast Admin activation.
          </p>
        </div>
        <div className="page-hero-media">
          <img
            src="/images/photo-nclex-study.jpg"
            alt="Nursing student studying NCLEX-RN on laptop"
          />
        </div>
      </section>

      <div className="steps-strip" aria-label="How activation works">
        <div className="step-pill">
          <span className="step-num">1</span>
          <div>
            <strong>Choose a Plan</strong>
            <small>30, 60, 90, or 180-day window</small>
          </div>
        </div>
        <div className="step-pill">
          <span className="step-num">2</span>
          <div>
            <strong>Bank Transfer</strong>
            <small>Nigerian (NGN) or International (USD/GBP)</small>
          </div>
        </div>
        <div className="step-pill">
          <span className="step-num">3</span>
          <div>
            <strong>Portal Activated</strong>
            <small>Submit reference for Admin verification</small>
          </div>
        </div>
      </div>

      <div className="currency-toggle" role="tablist" aria-label="Student payment region">
        <button
          type="button"
          role="tab"
          aria-selected={regionTab === 'NG'}
          className={`pill-btn ${regionTab === 'NG' ? 'active' : ''}`}
          onClick={() => {
            setRegionTab('NG');
            setBankUsed(NIGERIAN_ACCOUNTS[0].bankName);
          }}
        >
          Nigerian Students (NGN ₦)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={regionTab === 'INTL'}
          className={`pill-btn ${regionTab === 'INTL' ? 'active' : ''}`}
          onClick={() => {
            setRegionTab('INTL');
            setBankUsed(INTERNATIONAL_ACCOUNTS[0].bankName);
          }}
        >
          International Students (USD $ / GBP £)
        </button>
      </div>

      <section className="plans-grid" aria-label="Subscription plans">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const selected = plan.id === planId;
          return (
            <article
              key={plan.id}
              className={`card plan-card ${selected ? 'plan-selected' : ''}`}
            >
              <div className="plan-head">
                <h2>{plan.name}</h2>
                {plan.badge && <span className="badge badge-accent">{plan.badge}</span>}
              </div>
              <div className="plan-price">
                {regionTab === 'NG' ? (
                  <>
                    <strong>₦{plan.priceNGN.toLocaleString()}</strong>
                    <span> / {plan.durationDays} days</span>
                  </>
                ) : (
                  <>
                    <strong>${plan.priceUSD}</strong>
                    <span> / {plan.durationDays} days</span>
                  </>
                )}
              </div>
              <ul className="check-list">
                {plan.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <button
                type="button"
                className={`btn ${selected ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setPlanId(plan.id)}
              >
                {selected ? 'Selected Plan' : `Select ${plan.name}`}
              </button>
            </article>
          );
        })}
      </section>

      <section className="stack-md">
        <h2>
          {regionTab === 'NG'
            ? 'Nigerian Bank Account Details (NGN)'
            : 'International Bank Account Details (USD / GBP)'}
        </h2>
        <div className="two-col">
          {accounts.map((acc) => (
            <article key={acc.accountNumber} className="card bank-card stack-sm">
              <div className="bank-card-top">
                <strong>{acc.label}</strong>
                <span className="tag">{acc.currency}</span>
              </div>
              <dl className="bank-dl">
                <div>
                  <dt>Bank</dt>
                  <dd>{acc.bankName}</dd>
                </div>
                <div>
                  <dt>Account Name</dt>
                  <dd>{acc.accountName}</dd>
                </div>
                <div>
                  <dt>Account Number</dt>
                  <dd className="acct-num">
                    <span>{acc.accountNumber}</span>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => handleCopy(acc.accountNumber, acc.accountNumber)}
                    >
                      {copied === acc.accountNumber ? 'Copied!' : 'Copy'}
                    </button>
                  </dd>
                </div>
                {acc.routingOrSwift && (
                  <div>
                    <dt>SWIFT / Routing / IBAN</dt>
                    <dd>{acc.routingOrSwift}</dd>
                  </div>
                )}
              </dl>
              {acc.note && <p className="muted small">{acc.note}</p>}
            </article>
          ))}
        </div>
      </section>

      <section className="card narrow-card stack-md">
        <div>
          <h2>Confirm Your Payment for Activation</h2>
          <p className="muted">
            Selected plan: <strong>{activePlan.name}</strong> (
            {regionTab === 'NG'
              ? `₦${activePlan.priceNGN.toLocaleString()}`
              : `$${activePlan.priceUSD}`}
            ). Need help? WhatsApp {SITE_CONTACT.whatsappDisplay}.
          </p>
        </div>

        {!user ? (
          <div className="stack-sm">
            <p>
              Please create your student account or sign in first so we can link your payment to
              your portal access.
            </p>
            <div className="hero-actions">
              <Link to="/auth" className="btn btn-primary">
                Sign in / Create Student Account
              </Link>
            </div>
          </div>
        ) : (
          <>
            {feedback && (
              <div className={feedback.type === 'ok' ? 'alert-good' : 'alert-error'} role="status">
                {feedback.text}
              </div>
            )}

            <form className="stack-sm" onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="pay-bank">Account paid into</label>
                <select
                  id="pay-bank"
                  className="select-input"
                  value={bankUsed}
                  onChange={(e) => setBankUsed(e.target.value)}
                >
                  {accounts.map((a) => (
                    <option key={a.bankName} value={a.bankName}>
                      {a.bankName} ({a.accountNumber})
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="pay-ref">Transaction / Transfer Reference</label>
                <input
                  id="pay-ref"
                  type="text"
                  required
                  placeholder="e.g., GTB-20261209-884920 or Sender Name + Date"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="pay-notes">Additional notes (optional)</label>
                <textarea
                  id="pay-notes"
                  rows={2}
                  placeholder="Sender bank name or WhatsApp number for quick verification…"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary btn-lg" disabled={busy}>
                {busy ? 'Submitting…' : 'Submit Payment Proof'}
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
}
