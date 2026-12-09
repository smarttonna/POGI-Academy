import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SUBSCRIPTION_PLANS } from '../config/siteConfig';
import { useAuth } from '../contexts/AuthContext';
import {
  adminActivateSubscription,
  adminApprovePayment,
  adminLoadAllUsers,
  adminLoadInquiries,
  adminLoadPayments,
  adminLoadSecurityAlerts,
  adminRejectPayment,
  adminResolveSecurityAlert,
  adminSendWarning,
  adminSetAccountStatus,
  adminUpdateInquiryStatus,
  daysRemaining,
} from '../lib/store';
import type {
  PaymentSubmission,
  PlanId,
  SecurityAlert,
  ServiceInquiry,
  UserProfile,
} from '../types';

type AdminTab = 'alerts' | 'payments' | 'students' | 'inquiries';

export function AdminDashboardPage() {
  const { profile } = useAuth();
  const [tab, setTab] = useState<AdminTab>('alerts');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [payments, setPayments] = useState<PaymentSubmission[]>([]);
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);
  const [inquiries, setInquiries] = useState<ServiceInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  const reviewerEmail = profile?.email ?? 'admin';

  const loadAll = async () => {
    setLoading(true);
    const [u, p, a, i] = await Promise.all([
      adminLoadAllUsers(),
      adminLoadPayments(),
      adminLoadSecurityAlerts(),
      adminLoadInquiries(),
    ]);
    setUsers(u);
    setPayments(p);
    setAlerts(a);
    setInquiries(i);
    setLoading(false);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 4000);
  };

  const openAlerts = alerts.filter((a) => a.status === 'open').length;
  const pendingPayments = payments.filter((p) => p.status === 'pending').length;
  const newInquiries = inquiries.filter((i) => i.status === 'new').length;

  const handleAlertAction = async (
    alert: SecurityAlert,
    action: 'warn' | 'hold' | 'block' | 'dismiss'
  ) => {
    if (action === 'warn') {
      const msg =
        window.prompt(
          'Warning message to send to the student:',
          `Unusual login detected from ${alert.newRegionLabel} (IP: ${alert.newIp}). Sharing accounts is prohibited. Repeated cross-region logins will result in account suspension.`
        ) ?? '';
      if (!msg.trim()) return;
      await adminSendWarning(alert.uid, msg.trim());
      await adminResolveSecurityAlert(alert.id, 'warned', reviewerEmail, msg.trim());
      notify(`Warning sent to ${alert.studentName}.`);
    } else if (action === 'hold') {
      const reason = `Account placed ON HOLD due to cross-region login from ${alert.newRegionLabel} (previous: ${alert.previousRegionLabel}). Contact POGI Academy Admin.`;
      await adminSetAccountStatus(alert.uid, 'on_hold', reason);
      await adminResolveSecurityAlert(alert.id, 'held', reviewerEmail, reason);
      notify(`${alert.studentName}'s account is now ON HOLD.`);
    } else if (action === 'block') {
      const reason = `Account BLOCKED due to IP/region trespass from ${alert.newRegionLabel}.`;
      await adminSetAccountStatus(alert.uid, 'blocked', reason);
      await adminResolveSecurityAlert(alert.id, 'blocked', reviewerEmail, reason);
      notify(`${alert.studentName}'s account has been BLOCKED.`);
    } else {
      await adminResolveSecurityAlert(alert.id, 'dismissed', reviewerEmail, 'Verified legitimate');
      notify('Alert dismissed.');
    }
    await loadAll();
  };

  const handleManualActivate = async (u: UserProfile, planId: PlanId) => {
    const plan = SUBSCRIPTION_PLANS.find((p) => p.id === planId);
    if (!plan) return;
    await adminActivateSubscription(u.uid, plan.id, plan.durationDays);
    notify(`Activated ${plan.name} (${plan.durationDays} days) for ${u.displayName}.`);
    await loadAll();
  };

  const handleManualWarn = async (u: UserProfile) => {
    const msg = window.prompt(
      `Send warning to ${u.displayName}:`,
      'Unusual account activity detected. Please do not share your login details.'
    );
    if (!msg?.trim()) return;
    await adminSendWarning(u.uid, msg.trim());
    notify(`Warning sent to ${u.displayName}.`);
    await loadAll();
  };

  return (
    <div className="container stack-lg">
      <div className="section-head">
        <div>
          <span className="eyebrow">Administrator Control Center</span>
          <h1>POGI Academy Admin Dashboard</h1>
        </div>
        <div className="hero-actions">
          <Link to="/review" className="btn btn-secondary btn-sm">
            RN Question Review
          </Link>
          <button type="button" className="btn btn-ghost btn-sm" onClick={loadAll}>
            Refresh
          </button>
        </div>
      </div>

      <section className="stat-strip">
        <div className="card stat-tile">
          <span className="muted small">Open IP Trespass Alerts</span>
          <strong style={{ color: openAlerts > 0 ? 'var(--bad)' : undefined }}>{openAlerts}</strong>
        </div>
        <div className="card stat-tile">
          <span className="muted small">Pending Payments</span>
          <strong>{pendingPayments}</strong>
        </div>
        <div className="card stat-tile">
          <span className="muted small">Total Users</span>
          <strong>{users.length}</strong>
        </div>
        <div className="card stat-tile">
          <span className="muted small">New Service Inquiries</span>
          <strong>{newInquiries}</strong>
        </div>
      </section>

      {toast && (
        <div className="alert-good" role="status">
          {toast}
        </div>
      )}

      <div className="filter-pills" role="tablist" aria-label="Admin sections">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'alerts'}
          className={`pill-btn ${tab === 'alerts' ? 'active' : ''}`}
          onClick={() => setTab('alerts')}
        >
          IP Trespass Alerts ({openAlerts} open)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'payments'}
          className={`pill-btn ${tab === 'payments' ? 'active' : ''}`}
          onClick={() => setTab('payments')}
        >
          Payments ({pendingPayments} pending)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'students'}
          className={`pill-btn ${tab === 'students' ? 'active' : ''}`}
          onClick={() => setTab('students')}
        >
          Students & Subscriptions ({users.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'inquiries'}
          className={`pill-btn ${tab === 'inquiries' ? 'active' : ''}`}
          onClick={() => setTab('inquiries')}
        >
          Service Inquiries ({newInquiries} new)
        </button>
      </div>

      {loading ? (
        <div className="card">Loading admin data…</div>
      ) : (
        <>
          {tab === 'alerts' && (
            <section className="card stack-sm">
              <h2>IP & Region Trespass Alerts</h2>
              <p className="muted small">
                Automatically triggered when a student signs in from a different geographic region
                or country than their registered region.
              </p>
              {alerts.length === 0 ? (
                <p className="muted">No IP trespass alerts recorded yet.</p>
              ) : (
                <div className="table-scroll">
                  <table className="clinical-table">
                    <thead>
                      <tr>
                        <th scope="col">Time</th>
                        <th scope="col">Student</th>
                        <th scope="col">Previous Region / IP</th>
                        <th scope="col">New Login Region / IP</th>
                        <th scope="col">Status</th>
                        <th scope="col">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {alerts.map((a) => (
                        <tr key={a.id}>
                          <td>{new Date(a.createdAt).toLocaleString()}</td>
                          <td>
                            <strong>{a.studentName}</strong>
                            <div className="muted small">{a.email}</div>
                          </td>
                          <td>
                            {a.previousRegionLabel}
                            <div className="muted small">{a.previousIp}</div>
                          </td>
                          <td>
                            <strong>{a.newRegionLabel}</strong>
                            <div className="muted small">{a.newIp}</div>
                          </td>
                          <td>
                            <span
                              className={`badge ${
                                a.status === 'open'
                                  ? 'badge-bad'
                                  : a.status === 'dismissed'
                                    ? 'badge-good'
                                    : 'badge-warn'
                              }`}
                            >
                              {a.status}
                            </span>
                          </td>
                          <td>
                            <div className="action-row">
                              <button
                                type="button"
                                className="btn btn-warn btn-sm"
                                onClick={() => handleAlertAction(a, 'warn')}
                              >
                                Warn
                              </button>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => handleAlertAction(a, 'hold')}
                              >
                                Hold
                              </button>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() => handleAlertAction(a, 'block')}
                              >
                                Block
                              </button>
                              {a.status === 'open' && (
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-sm"
                                  onClick={() => handleAlertAction(a, 'dismiss')}
                                >
                                  Dismiss
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {tab === 'payments' && (
            <section className="card stack-sm">
              <h2>Payment Verification Queue</h2>
              {payments.length === 0 ? (
                <p className="muted">No payment submissions yet.</p>
              ) : (
                <div className="table-scroll">
                  <table className="clinical-table">
                    <thead>
                      <tr>
                        <th scope="col">Date</th>
                        <th scope="col">Student</th>
                        <th scope="col">Plan</th>
                        <th scope="col">Amount & Bank</th>
                        <th scope="col">Reference</th>
                        <th scope="col">Status</th>
                        <th scope="col">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {payments.map((p) => (
                        <tr key={p.id}>
                          <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                          <td>
                            <strong>{p.studentName}</strong>
                            <div className="muted small">{p.email}</div>
                          </td>
                          <td>{p.planName}</td>
                          <td>
                            <strong>
                              {p.currency} {p.amount.toLocaleString()}
                            </strong>
                            <div className="muted small">{p.bankUsed}</div>
                          </td>
                          <td>
                            {p.reference}
                            {p.notes && <div className="muted small">{p.notes}</div>}
                          </td>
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
                          <td>
                            {p.status === 'pending' ? (
                              <div className="action-row">
                                <button
                                  type="button"
                                  className="btn btn-primary btn-sm"
                                  onClick={async () => {
                                    await adminApprovePayment(p, reviewerEmail);
                                    notify(`Approved ${p.planName} for ${p.studentName}.`);
                                    await loadAll();
                                  }}
                                >
                                  Approve & Activate
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-danger btn-sm"
                                  onClick={async () => {
                                    await adminRejectPayment(p.id, reviewerEmail);
                                    notify('Payment rejected.');
                                    await loadAll();
                                  }}
                                >
                                  Reject
                                </button>
                              </div>
                            ) : (
                              <span className="muted small">{p.reviewedBy || '—'}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}

          {tab === 'students' && (
            <section className="card stack-sm">
              <h2>Students & Subscriptions</h2>
              <div className="table-scroll">
                <table className="clinical-table">
                  <thead>
                    <tr>
                      <th scope="col">User</th>
                      <th scope="col">Role / Status</th>
                      <th scope="col">Plan / Days Left</th>
                      <th scope="col">Region / Trespasses</th>
                      <th scope="col">Quick Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.uid}>
                        <td>
                          <strong>{u.displayName}</strong>
                          <div className="muted small">{u.email}</div>
                          {u.phone && <div className="muted small">{u.phone}</div>}
                        </td>
                        <td>
                          <span className="tag">{u.role}</span>{' '}
                          <span
                            className={`badge ${
                              u.accountStatus === 'active'
                                ? 'badge-good'
                                : u.accountStatus === 'blocked'
                                  ? 'badge-bad'
                                  : 'badge-warn'
                            }`}
                          >
                            {u.accountStatus}
                          </span>
                        </td>
                        <td>
                          {u.subscriptionPlanId ? u.subscriptionPlanId.toUpperCase() : 'None'}
                          <div className="muted small">
                            {u.subscriptionExpiresAt ? `${daysRemaining(u)}d left` : 'Inactive'}
                          </div>
                        </td>
                        <td>
                          {u.lastLoginRegionLabel || '—'}
                          <div className="muted small">
                            Trespasses: <strong>{u.trespassCount ?? 0}</strong>
                          </div>
                        </td>
                        <td>
                          <div className="action-row">
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => handleManualActivate(u, '30d')}
                            >
                              +30d
                            </button>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleManualActivate(u, '60d')}
                            >
                              +60d
                            </button>
                            <button
                              type="button"
                              className="btn btn-warn btn-sm"
                              onClick={() => handleManualWarn(u)}
                            >
                              Warn
                            </button>
                            {u.accountStatus !== 'on_hold' ? (
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={async () => {
                                  await adminSetAccountStatus(u.uid, 'on_hold');
                                  notify(`${u.displayName} put on hold.`);
                                  await loadAll();
                                }}
                              >
                                Hold
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={async () => {
                                  await adminSetAccountStatus(u.uid, 'active', '');
                                  notify(`${u.displayName} reactivated.`);
                                  await loadAll();
                                }}
                              >
                                Reactivate
                              </button>
                            )}
                            {u.accountStatus !== 'blocked' ? (
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={async () => {
                                  await adminSetAccountStatus(u.uid, 'blocked');
                                  notify(`${u.displayName} blocked.`);
                                  await loadAll();
                                }}
                              >
                                Block
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={async () => {
                                  await adminSetAccountStatus(u.uid, 'active', '');
                                  notify(`${u.displayName} unblocked.`);
                                  await loadAll();
                                }}
                              >
                                Unblock
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === 'inquiries' && (
            <section className="card stack-sm">
              <h2>Service Inquiries (IELTS, Boards, Visas, Travel & Immigration)</h2>
              {inquiries.length === 0 ? (
                <p className="muted">No service inquiries submitted yet.</p>
              ) : (
                <div className="table-scroll">
                  <table className="clinical-table">
                    <thead>
                      <tr>
                        <th scope="col">Date</th>
                        <th scope="col">Client</th>
                        <th scope="col">Service</th>
                        <th scope="col">Message</th>
                        <th scope="col">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inquiries.map((inq) => (
                        <tr key={inq.id}>
                          <td>{new Date(inq.createdAt).toLocaleDateString()}</td>
                          <td>
                            <strong>{inq.name}</strong>
                            <div className="muted small">{inq.email}</div>
                            <div className="muted small">
                              {inq.phone} · {inq.country}
                            </div>
                          </td>
                          <td>{inq.serviceTitle}</td>
                          <td>{inq.message}</td>
                          <td>
                            <select
                              aria-label={`Status for ${inq.name}`}
                              className="cloze-select"
                              value={inq.status}
                              onChange={async (e) => {
                                await adminUpdateInquiryStatus(
                                  inq.id,
                                  e.target.value as ServiceInquiry['status']
                                );
                                notify('Inquiry status updated.');
                                await loadAll();
                              }}
                            >
                              <option value="new">New</option>
                              <option value="contacted">Contacted</option>
                              <option value="resolved">Resolved</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
