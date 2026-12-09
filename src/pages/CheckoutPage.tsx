import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CheckoutSteps } from '../components/CheckoutSteps';
import {
  INTERNATIONAL_ACCOUNTS,
  NIGERIAN_ACCOUNTS,
  SITE_CONTACT,
  SUBSCRIPTION_PLANS,
} from '../config/siteConfig';
import { useAuth } from '../contexts/AuthContext';
import { fetchClientIpInfo, submitPaymentProof } from '../lib/store';

type Stage = 'transfer' | 'confirm' | 'done';

export function CheckoutPage() {
  const { planId } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user, profile } = useAuth();

  const plan = SUBSCRIPTION_PLANS.find((p) => p.id === planId);

  const [region, setRegion] = useState<'NG' | 'INTL'>(
    params.get('region') === 'INTL' ? 'INTL' : 'NG'
  );
  const [stage, setStage] = useState<Stage>('transfer');
  const [bankIdx, setBankIdx] = useState(0);
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');
  const [copied, setCopied] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState('');

  // Pre-select region from the student's location unless they chose one already.
  useEffect(() => {
    if (params.get('region')) return;
    fetchClientIpInfo().then((info) => {
      const c = info.country;
      if (c && c !== 'NG' && c !== 'LOCAL' && c !== 'Unknown') setRegion('INTL');
    });
  }, [params]);

  if (!plan) return <Navigate to="/plans" replace />;

  const accounts = region === 'NG' ? NIGERIAN_ACCOUNTS : INTERNATIONAL_ACCOUNTS;
  const account = accounts[Math.min(bankIdx, accounts.length - 1)];
  const amountLabel =
    region === 'NG' ? `₦${plan.priceNGN.toLocaleString()}` : `$${plan.priceUSD}`;

  const copy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      window.setTimeout(() => setCopied(''), 1800);
    } catch {
      /* clipboard blocked */
    }
  };

  const switchRegion = (r: 'NG' | 'INTL') => {
    setRegion(r);
    setBankIdx(0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;
    setError('');
    setBusy(true);
    try {
      await submitPaymentProof({
        uid: user.uid,
        email: profile.email,
        studentName: profile.displayName,
        planId: plan.id,
        planName: plan.name,
        durationDays: plan.durationDays,
        currency: region === 'NG' ? 'NGN' : 'USD',
        amount: region === 'NG' ? plan.priceNGN : plan.priceUSD,
        bankUsed: account.bankName,
        reference: reference.trim(),
        notes: notes.trim(),
      });
      setSubmittedRef(reference.trim());
      setStage('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit payment. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  if (stage === 'done') {
    return (
      <div className="container narrow checkout-page stack-lg">
        <CheckoutSteps current={3} />
        <div className="card success-card stack-md">
          <div className="success-check" aria-hidden="true">
            ✓
          </div>
          <h1 className="serif-heading">Payment submitted!</h1>
          <p className="muted">
            Thank you, {profile?.displayName?.split(' ')[0] || 'student'}. We received your transfer
            reference <strong>{submittedRef}</strong> for <strong>{plan.name}</strong> (
            {amountLabel}). Our Admin team will verify it and activate your NCLEX-RN portal shortly —
            usually within a few hours.
          </p>
          <div className="hero-actions center-actions">
            <button type="button" className="btn btn-primary btn-pill btn-lg" onClick={() => navigate('/account')}>
              Go to My Account
            </button>
            <a
              href={SITE_CONTACT.whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-pill btn-lg"
            >
              Message us on WhatsApp
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container checkout-page stack-lg">
      <CheckoutSteps current={3} />

      <div className="checkout-grid">
        {/* Order summary */}
        <aside className="card order-summary stack-md" aria-label="Order summary">
          <div>
            <span className="pill-mint">YOUR PLAN</span>
            <h2 className="serif-heading" style={{ margin: '0.6rem 0 0.25rem' }}>
              {plan.name}
            </h2>
            <p className="muted small" style={{ margin: 0 }}>
              {plan.durationDays} days full NCLEX-RN question bank access
            </p>
          </div>

          <div className="order-amount">
            <span className="muted small">Amount to pay</span>
            <strong>{amountLabel}</strong>
          </div>

          <ul className="check-list">
            {plan.features.slice(0, 4).map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>

          <Link to={`/plans?plan=${plan.id}&region=${region}`} className="btn-link">
            ← Change plan
          </Link>
        </aside>

        {/* Payment steps */}
        <section className="card stack-md pay-panel">
          <div className="currency-toggle" role="tablist" aria-label="Payment region">
            <button
              type="button"
              role="tab"
              aria-selected={region === 'NG'}
              className={`pill-btn ${region === 'NG' ? 'active' : ''}`}
              onClick={() => switchRegion('NG')}
            >
              Nigeria (₦)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={region === 'INTL'}
              className={`pill-btn ${region === 'INTL' ? 'active' : ''}`}
              onClick={() => switchRegion('INTL')}
            >
              International ($ / £)
            </button>
          </div>

          {stage === 'transfer' && (
            <div className="stack-md">
              <div>
                <h1 className="serif-heading pay-title">
                  Step 1 · Transfer <span className="aqua-text">{amountLabel}</span>
                </h1>
                <p className="muted small" style={{ margin: 0 }}>
                  Send the exact amount to the account below, then tap &ldquo;I&apos;ve made the
                  transfer&rdquo;.
                </p>
              </div>

              {accounts.length > 1 && (
                <div className="bank-switch" role="tablist" aria-label="Choose bank account">
                  {accounts.map((a, i) => (
                    <button
                      key={a.accountNumber}
                      type="button"
                      role="tab"
                      aria-selected={i === bankIdx}
                      className={`pill-btn ${i === bankIdx ? 'active' : ''}`}
                      onClick={() => setBankIdx(i)}
                    >
                      {a.currency}
                    </button>
                  ))}
                </div>
              )}

              <dl className="bank-dl bank-box">
                <div>
                  <dt>Bank</dt>
                  <dd>{account.bankName}</dd>
                </div>
                <div>
                  <dt>Account name</dt>
                  <dd>{account.accountName}</dd>
                </div>
                <div>
                  <dt>Account number</dt>
                  <dd className="acct-num">
                    <span>{account.accountNumber}</span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-pill btn-sm"
                      onClick={() => copy(account.accountNumber, 'acct')}
                    >
                      {copied === 'acct' ? 'Copied ✓' : 'Copy'}
                    </button>
                  </dd>
                </div>
                {account.routingOrSwift && (
                  <div>
                    <dt>SWIFT / Routing / IBAN</dt>
                    <dd>{account.routingOrSwift}</dd>
                  </div>
                )}
              </dl>
              {account.note && <p className="muted small" style={{ margin: 0 }}>{account.note}</p>}

              <button
                type="button"
                className="btn btn-primary btn-pill btn-lg"
                onClick={() => setStage('confirm')}
              >
                I&apos;ve made the transfer →
              </button>
            </div>
          )}

          {stage === 'confirm' && (
            <form className="stack-md" onSubmit={handleSubmit}>
              <div>
                <h1 className="serif-heading pay-title">
                  Step 2 · <span className="aqua-text">Confirm your payment</span>
                </h1>
                <p className="muted small" style={{ margin: 0 }}>
                  Enter your transfer reference so we can match and activate your account.
                </p>
              </div>

              {error && (
                <div className="alert-error" role="alert">
                  {error}
                </div>
              )}

              <div className="field">
                <label htmlFor="pay-ref">Transaction / transfer reference</label>
                <input
                  id="pay-ref"
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. GTB-20261209-884920 or sender name + date"
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="pay-notes">Notes (optional)</label>
                <textarea
                  id="pay-notes"
                  rows={2}
                  placeholder="Sender bank or WhatsApp number for quick verification…"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn-primary btn-pill btn-lg" disabled={busy}>
                  {busy ? 'Submitting…' : 'Submit payment'}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-pill"
                  onClick={() => setStage('transfer')}
                >
                  ← Back to bank details
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
