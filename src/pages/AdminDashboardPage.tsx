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
  const [tab, setTab] = useState<AdminTab>('students');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [payments, setPayments] = useState<PaymentSubmission[]>([]);
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);
  const [inquiries, setInquiries] = useState<ServiceInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [studentFilter, setStudentFilter] = useState<'all' | 'pending_payment' | 'active' | 'on_hold' | 'blocked'>('all');
  const [studentQuery, setStudentQuery] = useState('');
  const [planSelection, setPlanSelection] = useState<Record<string, PlanId>>({});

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

  const notify = (text: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ kind, text });
    window.setTimeout(() => setToast(null), 5000);
  };

  const openAlerts = alerts.filter((a) => a.status === 'open').length;
  const pendingPayments = payments.filter((p) => p.status === 'pending').length;
  const pendingStudents = users.filter((u) => u.accountStatus === 'pending_payment').length;
  const newInquiries = inquiries.filter((i) => i.status === 'new').length;

  const filteredUsers = users.filter((u) => {
    if (studentFilter !== 'all' && u.accountStatus !== studentFilter) return false;
    if (studentQuery.trim()) {
      const q = studentQuery.toLowerCase();
      const hay = `${u.displayName} ${u.email} ${u.phone ?? ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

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
    setBusyUid(u.uid);
    try {
      await adminActivateSubscription(u.uid, plan.id, plan.durationDays);
      notify(`Approved & activated ${plan.name} (${plan.durationDays} days) for ${u.displayName}.`);
      await loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not activate student.', 'err');
    } finally {
      setBusyUid(null);
    }
  };

  const handleManualWarn = async (u: UserProfile) => {
    const msg = window.prompt(
      `Send warning to ${u.displayName}:`,
      'Unusual account activity detected. Please do not share your login details.'
    );
    if (!msg?.trim()) return;
    setBusyUid(u.uid);
    try {
      await adminSendWarning(u.uid, msg.trim());
      notify(`Warning sent to ${u.displayName}.`);
      await loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not send warning.', 'err');
    } finally {
      setBusyUid(null);
    }
  };

  const handleStatusChange = async (
    u: UserProfile,
    nextStatus: UserProfile['accountStatus'],
    label: string,
    clearWarning = false
  ) => {
    setBusyUid(u.uid);
    try {
      await adminSetAccountStatus(u.uid, nextStatus, clearWarning ? '' : undefined);
      notify(`${u.displayName} ${label}.`);
      await loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Could not update status.', 'err');
    } finally {
      setBusyUid(null);
    }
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
          <span className="muted small">Pending Student Approvals</span>
          <strong style={{ color: pendingStudents > 0 ? 'var(--brand)' : undefined }}>
            {pendingStudents}
          </strong>
        </div>
        <div className="card stat-tile">
          <span className="muted small">Pending Payments</span>
          <strong>{pendingPayments}</strong>
        </div>
        <div className="card stat-tile">
          <span className="muted small">Open IP Trespass Alerts</span>
          <strong style={{ color: openAlerts > 0 ? 'var(--bad)' : undefined }}>{openAlerts}</strong>
        </div>
        <div className="card stat-tile">
          <span className="muted small">New Service Inquiries</span>
          <strong>{newInquiries}</strong>
        </div>
      </section>

      {toast && (
        <div className={toast.kind === 'err' ? 'alert-error' : 'alert-good'} role="status">
          {toast.text}
        </div>
      )}

      <div className="filter-pills" role="tablist" aria-label="Admin sections">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'students'}
          className={`pill-btn ${tab === 'students' ? 'active' : ''}`}
          onClick={() => setTab('students')}
        >
          Students &amp; Subscriptions ({users.length}
          {pendingStudents > 0 ? ` · ${pendingStudents} pending` : ''})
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
          aria-selected={tab === 'alerts'}
          className={`pill-btn ${tab === 'alerts' ? 'active' : ''}`}
          onClick={() => setTab('alerts')}
        >
          IP Trespass Alerts ({openAlerts} open)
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
            <section className="card stack-md">
              <div className="section-head">
                <div>
                  <h2 style={{ margin: 0 }}>Students &amp; Subscriptions</h2>
                  <p className="muted small" style={{ margin: '0.2rem 0 0' }}>
                    Approve any registered student by choosing their subscription duration and
                    clicking Approve &amp; Activate.
                  </p>
                </div>
                <input
                  type="search"
                  className="admin-search"
                  aria-label="Search students by name, email, or phone"
                  placeholder="Search name, email, or phone…"
                  value={studentQuery}
                  onChange={(e) => setStudentQuery(e.target.value)}
                />
              </div>

              <div className="filter-pills" role="group" aria-label="Filter students by status">
                {(
                  [
                    ['all', `All (${users.length})`],
                    ['pending_payment', `Pending Approval (${pendingStudents})`],
                    ['active', `Active (${users.filter((u) => u.accountStatus === 'active').length})`],
                    ['on_hold', `On Hold (${users.filter((u) => u.accountStatus === 'on_hold').length})`],
                    ['blocked', `Blocked (${users.filter((u) => u.accountStatus === 'blocked').length})`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    className={`pill-btn ${studentFilter === key ? 'active' : ''}`}
                    onClick={() => setStudentFilter(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {filteredUsers.length === 0 ? (
                <p className="muted">No students match the current filter.</p>
              ) : (
                <div className="student-card-list">
                  {filteredUsers.map((u) => {
                    const selectedPlan = planSelection[u.uid] ?? u.subscriptionPlanId ?? '30d';
                    const isBusy = busyUid === u.uid;
                    const rem = daysRemaining(u);
                    const isPending = u.accountStatus === 'pending_payment';
                    const isExpired = u.accountStatus === 'active' && rem === 0;

                    return (
                      <article
                        key={u.uid}
                        className={`student-row-card ${isPending ? 'student-row-pending' : ''}`}
                      >
                        <div className="student-row-main">
                          <div className="student-row-head">
                            <strong>{u.displayName}</strong>
                            <span className="tag">{u.role}</span>
                            <span
                              className={`badge ${
                                u.accountStatus === 'active' && !isExpired
                                  ? 'badge-good'
                                  : u.accountStatus === 'blocked'
                                    ? 'badge-bad'
                                    : 'badge-warn'
                              }`}
                            >
                              {isPending
                                ? 'Pending Approval'
                                : isExpired
                                  ? 'Expired'
                                  : u.accountStatus.replace('_', ' ')}
                            </span>
                          </div>

                          <div className="student-row-meta">
                            <span>{u.email}</span>
                            {u.phone && <span>· {u.phone}</span>}
                            <span>
                              · Joined {new Date(u.createdAt).toLocaleDateString()}
                            </span>
                          </div>

                          <div className="student-row-stats">
                            <span>
                              <strong>Plan:</strong>{' '}
                              {u.subscriptionPlanId ? u.subscriptionPlanId.toUpperCase() : 'None'}
                              {u.subscriptionExpiresAt ? ` (${rem}d left)` : ''}
                            </span>
                            <span>
                              <strong>Region:</strong> {u.lastLoginRegionLabel || 'Not recorded'}
                            </span>
                            <span>
                              <strong>IP Trespasses:</strong> {u.trespassCount ?? 0}
                            </span>
                          </div>
                        </div>

                        <div className="student-row-controls">
                          <div className="approve-bar">
                            <select
                              aria-label={`Subscription plan for ${u.displayName}`}
                              className="admin-plan-select"
                              value={selectedPlan}
                              disabled={isBusy}
                              onChange={(e) =>
                                setPlanSelection((prev) => ({
                                  ...prev,
                                  [u.uid]: e.target.value as PlanId,
                                }))
                              }
                            >
                              {SUBSCRIPTION_PLANS.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.name} ({p.durationDays}d)
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              className="btn btn-primary btn-pill btn-sm"
                              disabled={isBusy}
                              onClick={() => handleManualActivate(u, selectedPlan)}
                            >
                              {isBusy
                                ? 'Saving…'
                                : isPending
                                  ? 'Approve & Activate'
                                  : 'Activate / Renew'}
                            </button>
                          </div>

                          <div className="action-row">
                            <button
                              type="button"
                              className="btn btn-warn btn-pill btn-sm"
                              disabled={isBusy}
                              onClick={() => handleManualWarn(u)}
                            >
                              Warn
                            </button>
                            {u.accountStatus !== 'on_hold' ? (
                              <button
                                type="button"
                                className="btn btn-ghost btn-pill btn-sm"
                                disabled={isBusy}
                                onClick={() => handleStatusChange(u, 'on_hold', 'put on hold')}
                              >
                                Hold
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="btn btn-secondary btn-pill btn-sm"
                                disabled={isBusy}
                                onClick={() =>
                                  handleStatusChange(u, 'active', 'reactivated', true)
                                }
                              >
                                Reactivate
                              </button>
                            )}
                            {u.accountStatus !== 'blocked' ? (
                              <button
                                type="button"
                                className="btn btn-danger btn-pill btn-sm"
                                disabled={isBusy}
                                onClick={() => handleStatusChange(u, 'blocked', 'blocked')}
                              >
                                Block
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="btn btn-secondary btn-pill btn-sm"
                                disabled={isBusy}
                                onClick={() =>
                                  handleStatusChange(u, 'active', 'unblocked', true)
                                }
                              >
                                Unblock
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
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
