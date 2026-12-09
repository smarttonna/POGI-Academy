import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SITE_CONTACT } from '../config/siteConfig';
import { useAuth } from '../contexts/AuthContext';
import { daysRemaining, loadMyPayments } from '../lib/store';
import type { PaymentSubmission } from '../types';

export function AccountPage() {
  const { user, profile, hasActiveAccess, refreshProfile } = useAuth();
  const [payments, setPayments] = useState<PaymentSubmission[]>([]);

  useEffect(() => {
    if (user) {
      loadMyPayments(user.uid).then(setPayments).catch(() => {});
    }
  }, [user]);

  if (!user || !profile) {
    return (
      <div className="container narrow">
        <div className="card stack-sm">
          <h1>Student Portal Login Required</h1>
          <p className="muted">
            POGI Academy’s NCLEX-RN Question Bank is exclusively for paid students. Sign in or
            create an account to subscribe.
          </p>
          <div className="hero-actions">
            <Link to="/auth" className="btn btn-primary">
              Sign in / Create Account
            </Link>
            <Link to="/enroll" className="btn btn-secondary">
              View Plans & Bank Details
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const remaining = daysRemaining(profile);
  const expired =
    profile.accountStatus === 'active' &&
    profile.subscriptionExpiresAt &&
    new Date(profile.subscriptionExpiresAt).getTime() <= Date.now();

  return (
    <div className="container narrow stack-md">
      <div className="section-head">
        <div>
          <h1>My Student Account</h1>
          <p className="muted">
            {profile.displayName} ({profile.email})
          </p>
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => refreshProfile()}>
          Refresh status
        </button>
      </div>

      {profile.warningMessage && (
        <div className="alert-error stack-sm" role="alert">
          <strong>Security / Admin Warning</strong>
          <p style={{ margin: 0 }}>{profile.warningMessage}</p>
          {profile.warningAt && (
            <small>Sent {new Date(profile.warningAt).toLocaleString()}</small>
          )}
        </div>
      )}

      <section className="card stack-sm">
        <div className="section-head">
          <h2>Subscription & Access Status</h2>
          <span
            className={`badge ${
              hasActiveAccess
                ? 'badge-good'
                : profile.accountStatus === 'blocked'
                  ? 'badge-bad'
                  : 'badge-warn'
            }`}
          >
            {hasActiveAccess
              ? 'Active'
              : expired
                ? 'Expired'
                : profile.accountStatus.replace('_', ' ')}
          </span>
        </div>

        {profile.accountStatus === 'blocked' && (
          <p className="alert-error">
            Your account has been <strong>blocked</strong> by the Administrator (for example, due
            to repeated unauthorized multi-region logins). Contact {SITE_CONTACT.email} or WhatsApp{' '}
            {SITE_CONTACT.whatsappDisplay} to appeal.
          </p>
        )}

        {profile.accountStatus === 'on_hold' && (
          <p className="alert-error">
            Your account is currently <strong>on hold</strong> pending security or billing review.
            Please contact our Admin team at {SITE_CONTACT.whatsappDisplay}.
          </p>
        )}

        {(profile.accountStatus === 'pending_payment' || expired) && (
          <p className="muted">
            {expired
              ? 'Your NCLEX-RN subscription window has ended. Renew below to continue practicing.'
              : 'Your account is awaiting paid subscription activation. There is no free tier—choose a 30, 60, 90, or 180-day plan and submit your bank transfer reference.'}
          </p>
        )}

        <dl className="bank-dl">
          <div>
            <dt>Current Plan</dt>
            <dd>{profile.subscriptionPlanId ? profile.subscriptionPlanId.toUpperCase() : 'None'}</dd>
          </div>
          <div>
            <dt>Days Remaining</dt>
            <dd>{hasActiveAccess ? `${remaining} day(s)` : '0'}</dd>
          </div>
          {profile.subscriptionExpiresAt && (
            <div>
              <dt>Expires On</dt>
              <dd>{new Date(profile.subscriptionExpiresAt).toLocaleDateString()}</dd>
            </div>
          )}
          <div>
            <dt>Registered Region</dt>
            <dd>{profile.registeredRegionLabel || 'Not recorded yet'}</dd>
          </div>
          <div>
            <dt>Last Login Region</dt>
            <dd>{profile.lastLoginRegionLabel || 'Not recorded yet'}</dd>
          </div>
        </dl>

        <div className="hero-actions">
          {hasActiveAccess ? (
            <>
              <Link to="/practice" className="btn btn-primary">
                Launch NCLEX-RN Practice
              </Link>
              <Link to="/analytics" className="btn btn-secondary">
                View Analytics
              </Link>
            </>
          ) : (
            profile.accountStatus !== 'blocked' && (
              <Link to="/enroll" className="btn btn-primary">
                Pay & Activate Subscription
              </Link>
            )
          )}
        </div>
      </section>

      <section className="card stack-sm">
        <h2>My Payment Submissions</h2>
        {payments.length === 0 ? (
          <p className="muted">No payment references submitted yet.</p>
        ) : (
          <div className="table-scroll">
            <table className="clinical-table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Plan</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Reference</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                    <td>{p.planName}</td>
                    <td>
                      {p.currency} {p.amount.toLocaleString()}
                    </td>
                    <td>{p.reference}</td>
                    <td>
                      <span
                        className={`badge ${
                          p.status === 'approved'
                            ? 'badge-good'
                            : p.status === 'rejected'
                              ? 'badge-bad'
                              : 'badge-warn'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
