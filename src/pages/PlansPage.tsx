import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckoutSteps } from '../components/CheckoutSteps';
import { SUBSCRIPTION_PLANS } from '../config/siteConfig';
import { useAuth } from '../contexts/AuthContext';
import type { PlanId } from '../types';

export function PlansPage() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const preselected = params.get('plan') as PlanId | null;
  const [region, setRegion] = useState<'NG' | 'INTL'>(
    params.get('region') === 'INTL' ? 'INTL' : 'NG'
  );

  const picked = SUBSCRIPTION_PLANS.find((p) => p.id === preselected);
  const goPay = (id: PlanId) => navigate(`/checkout/${id}?region=${region}`);

  return (
    <div className="container stack-lg checkout-page">
      <CheckoutSteps current={2} />

      <div className="page-head center-head">
        <h1 className="serif-heading">
          {profile?.displayName ? `Welcome, ${profile.displayName.split(' ')[0]}! ` : ''}
          Choose your <span className="aqua-text">NCLEX-RN plan</span>
        </h1>
        <p className="muted">
          Pick the access window that matches your exam date. Tap a plan and you&apos;ll go straight
          to payment.
        </p>
      </div>

      <div className="currency-toggle center-toggle" role="tablist" aria-label="Payment region">
        <button
          type="button"
          role="tab"
          aria-selected={region === 'NG'}
          className={`pill-btn ${region === 'NG' ? 'active' : ''}`}
          onClick={() => setRegion('NG')}
        >
          Nigeria (₦ NGN)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={region === 'INTL'}
          className={`pill-btn ${region === 'INTL' ? 'active' : ''}`}
          onClick={() => setRegion('INTL')}
        >
          International ($ USD / £ GBP)
        </button>
      </div>

      {picked && (
        <div className="picked-banner">
          <div>
            <strong>You picked {picked.name}</strong>
            <span className="muted small">
              {' '}
              ·{' '}
              {region === 'NG'
                ? `₦${picked.priceNGN.toLocaleString()}`
                : `$${picked.priceUSD}`}{' '}
              for {picked.durationDays} days
            </span>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-pill"
            onClick={() => goPay(picked.id)}
          >
            Continue to payment →
          </button>
        </div>
      )}

      <section className="plans-grid" aria-label="Subscription plans">
        {SUBSCRIPTION_PLANS.map((plan) => {
          const isPicked = plan.id === preselected;
          return (
            <article
              key={plan.id}
              className={`card plan-card plan-clickable ${isPicked ? 'plan-selected' : ''} ${
                plan.badge === 'Most Popular' ? 'plan-featured' : ''
              }`}
            >
              <div className="plan-head">
                <h2>{plan.name}</h2>
                {plan.badge && <span className="badge badge-accent">{plan.badge}</span>}
              </div>
              <div className="plan-price">
                {region === 'NG' ? (
                  <strong>₦{plan.priceNGN.toLocaleString()}</strong>
                ) : (
                  <strong>${plan.priceUSD}</strong>
                )}
                <span> / {plan.durationDays} days</span>
              </div>
              <ul className="check-list">
                {plan.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <button
                type="button"
                className={`btn btn-pill ${isPicked || plan.badge === 'Most Popular' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => goPay(plan.id)}
              >
                Select &amp; pay →
              </button>
            </article>
          );
        })}
      </section>

      <p className="muted small center-text">
        Paid access only · No free tier · Questions? <Link to="/services#service-inquiry">Contact us</Link>
      </p>
    </div>
  );
}
