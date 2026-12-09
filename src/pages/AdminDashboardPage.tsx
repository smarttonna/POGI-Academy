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
  adminSetUserRole,
  adminUpdateInquiryStatus,
  daysRemaining,
} from '../lib/store';
import type {
  PaymentSubmission,
  PlanId,
  SecurityAlert,
  ServiceInquiry,
  UserProfile,
  UserRole,
} from '../types';

type AdminSection = 'pending' | 'users' | 'payments' | 'alerts' | 'inquiries';

export function AdminDashboardPage() {
  const { user, profile } = useAuth();
  const [section, setSection] = useState<AdminSection>('pending');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [payments, setPayments] = useState<PaymentSubmission[]>([]);
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);
  const [inquiries, setInquiries] = useState<ServiceInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [queryText, setQueryText] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [planPick, setPlanPick] = useState<Record<string, PlanId>>({});

  const reviewerEmail = profile?.email ?? 'admin';

  const loadAll = async () => {
    setLoading(true);
    try {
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
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const notify = (text: string, kind: 'ok' | 'err' = 'ok') => {
    setToast({ kind, text });
    window.setTimeout(() => setToast(null), 4500);
  };

  const pendingUsers = users.filter(
    (u) => u.role === 'student' && u.accountStatus === 'pending_payment'
  );
  const openAlerts = alerts.filter((a) => a.status === 'open').length;
  const pendingPayments = payments.filter((p) => p.status === 'pending').length;
  const newInquiries = inquiries.filter((i) => i.status === 'new').length;

  const visibleUsers = (section === 'pending' ? pendingUsers : users).filter((u) => {
    if (section === 'users' && roleFilter !== 'all' && u.role !== roleFilter) return false;
    if (queryText.trim()) {
      const q = queryText.toLowerCase();
      if (!`${u.displayName} ${u.email} ${u.phone ?? ''}`.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const run = async (id: string, fn: () => Promise<void>, successMsg: string) => {
    setBusyId(id);
    try {
      await fn();
      notify(successMsg);
      await loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Action failed.', 'err');
    } finally {
      setBusyId(null);
    }
  };

  const handleActivate = (u: UserProfile, planId: PlanId) => {
    const plan = SUBSCRIPTION_PLANS.find((p) => p.id === planId);
    if (!plan) return;
    run(
      u.uid,
      () => adminActivateSubscription(u.uid, plan.id, plan.durationDays),
      `${u.displayName} activated (${plan.name}).`
    );
  };

  const handleRoleChange = (u: UserProfile, nextRole: UserRole) => {
    if (u.uid === user?.uid && nextRole !== 'admin') {
      notify('You cannot remove your own Admin role.', 'err');
      return;
    }
    if (nextRole === 'admin' && !window.confirm(`Make ${u.displayName} (${u.email}) an Admin?`)) {
      return;
    }
    run(u.uid, () => adminSetUserRole(u.uid, nextRole), `${u.displayName} is now ${nextRole}.`);
  };

  const handleWarn = (u: UserProfile) => {
    const msg = window.prompt(
      `Warning for ${u.displayName}:`,
      'Unusual login activity detected. Do not share your account.'
    );
    if (!msg?.trim()) return;
    run(u.uid, () => adminSendWarning(u.uid, msg.trim()), `Warning sent to ${u.displayName}.`);
  };

  const handleAlertAction = (a: SecurityAlert, action: 'warn' | 'hold' | 'block' | 'dismiss') => {
    if (action === 'warn') {
      const msg = window.prompt(
        'Warning message:',
        `Login detected from ${a.newRegionLabel} (${a.newIp}). Sharing accounts is prohibited.`
      );
      if (!msg?.trim()) return;
      run(
        a.id,
        async () => {
          await adminSendWarning(a.uid, msg.trim());
          await adminResolveSecurityAlert(a.id, 'warned', reviewerEmail, msg.trim());
        },
        `Warned ${a.studentName}.`
      );
    } else if (action === 'hold') {
      run(
        a.id,
        async () => {
          await adminSetAccountStatus(a.uid, 'on_hold', `On hold: login from ${a.newRegionLabel}.`);
          await adminResolveSecurityAlert(a.id, 'held', reviewerEmail, 'On hold');
        },
        `${a.studentName} put on hold.`
      );
    } else if (action === 'block') {
      run(
        a.id,
        async () => {
          await adminSetAccountStatus(a.uid, 'blocked', `Blocked: login from ${a.newRegionLabel}.`);
          await adminResolveSecurityAlert(a.id, 'blocked', reviewerEmail, 'Blocked');
        },
        `${a.studentName} blocked.`
      );
    } else {
      run(
        a.id,
        () => adminResolveSecurityAlert(a.id, 'dismissed', reviewerEmail, 'Dismissed'),
        'Alert dismissed.'
      );
    }
  };

  const renderUserRow = (u: UserProfile) => {
    const isStaff = u.role === 'admin' || u.role === 'reviewer';
    const selectedPlan = planPick[u.uid] ?? u.subscriptionPlanId ?? '30d';
    const isBusy = busyId === u.uid;
    const rem = daysRemaining(u);
    const isPending = !isStaff && u.accountStatus === 'pending_payment';
    const isExpired = !isStaff && u.accountStatus === 'active' && rem === 0;

    return (
      <article key={u.uid} className={`student-row-card ${isPending ? 'student-row-pending' : ''}`}>
        <div className="student-row-main">
          <div className="student-row-head">
            <strong>{u.displayName}</strong>
            <span className={`badge ${u.role === 'admin' ? 'badge-good' : 'badge-neutral'}`}>
              {u.role === 'admin' ? 'Admin' : u.role === 'reviewer' ? 'RN Reviewer' : 'Student'}
            </span>
            {!isStaff && (
              <span
                className={`badge ${
                  u.accountStatus === 'active' && !isExpired
                    ? 'badge-good'
                    : u.accountStatus === 'blocked'
                      ? 'badge-bad'
                      : 'badge-warn'
                }`}
              >
                {isPending ? 'Pending' : isExpired ? 'Expired' : u.accountStatus.replace('_', ' ')}
              </span>
            )}
          </div>

          <div className="student-row-meta">
            <span>{u.email}</span>
            {u.phone && <span>· {u.phone}</span>}
          </div>

          {!isStaff && (
            <div className="student-row-stats">
              <span>
                <strong>Plan:</strong>{' '}
                {u.subscriptionPlanId ? `${u.subscriptionPlanId.toUpperCase()} (${rem}d)` : 'None'}
              </span>
              <span>
                <strong>Region:</strong> {u.lastLoginRegionLabel || '—'}
              </span>
              {(u.trespassCount ?? 0) > 0 && (
                <span style={{ color: 'var(--bad)' }}>
                  <strong>Alerts:</strong> {u.trespassCount}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="student-row-controls">
          {isStaff ? (
            <div className="action-row">
              {u.uid === user?.uid ? (
                <span className="muted small">Current Admin</span>
              ) : (
                <select
                  aria-label={`Role for ${u.displayName}`}
                  className="admin-plan-select"
                  value={u.role}
                  disabled={isBusy}
                  onChange={(e) => handleRoleChange(u, e.target.value as UserRole)}
                >
                  <option value="admin">Admin</option>
                  <option value="reviewer">RN Reviewer</option>
                  <option value="student">Student</option>
                </select>
              )}
            </div>
          ) : (
            <>
              <div className="approve-bar">
                <select
                  aria-label={`Plan for ${u.displayName}`}
                  className="admin-plan-select"
                  value={selectedPlan}
                  disabled={isBusy}
                  onChange={(e) =>
                    setPlanPick((prev) => ({ ...prev, [u.uid]: e.target.value as PlanId }))
                  }
                >
                  {SUBSCRIPTION_PLANS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.durationDays}d
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn btn-primary btn-pill btn-sm"
                  disabled={isBusy}
                  onClick={() => handleActivate(u, selectedPlan)}
                >
                  {isBusy ? '…' : isPending ? 'Approve' : 'Activate'}
                </button>
              </div>

              <div className="action-row">
                <select
                  aria-label={`Role for ${u.displayName}`}
                  className="admin-plan-select"
                  value={u.role}
                  disabled={isBusy}
                  onChange={(e) => handleRoleChange(u, e.target.value as UserRole)}
                >
                  <option value="student">Student</option>
                  <option value="reviewer">RN Reviewer</option>
                  <option value="admin">Admin</option>
                </select>

                <button
                  type="button"
                  className="btn btn-warn btn-pill btn-sm"
                  disabled={isBusy}
                  onClick={() => handleWarn(u)}
                >
                  Warn
                </button>

                {u.accountStatus !== 'on_hold' ? (
                  <button
                    type="button"
                    className="btn btn-ghost btn-pill btn-sm"
                    disabled={isBusy}
                    onClick={() =>
                      run(
                        u.uid,
                        () => adminSetAccountStatus(u.uid, 'on_hold'),
                        `${u.displayName} on hold.`
                      )
                    }
                  >
                    Hold
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-secondary btn-pill btn-sm"
                    disabled={isBusy}
                    onClick={() =>
                      run(
                        u.uid,
                        () => adminSetAccountStatus(u.uid, 'active', ''),
                        `${u.displayName} active.`
                      )
                    }
                  >
                    Resume
                  </button>
                )}

                {u.accountStatus !== 'blocked' ? (
                  <button
                    type="button"
                    className="btn btn-danger btn-pill btn-sm"
                    disabled={isBusy}
                    onClick={() =>
                      run(
                        u.uid,
                        () => adminSetAccountStatus(u.uid, 'blocked'),
                        `${u.displayName} blocked.`
                      )
                    }
                  >
                    Block
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-secondary btn-pill btn-sm"
                    disabled={isBusy}
                    onClick={() =>
                      run(
                        u.uid,
                        () => adminSetAccountStatus(u.uid, 'active', ''),
                        `${u.displayName} unblocked.`
                      )
                    }
                  >
                    Unblock
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="container stack-md">
      <div className="section-head">
        <h1 className="serif-heading" style={{ margin: 0 }}>
          Admin <span className="aqua-text">Console</span>
        </h1>
        <button type="button" className="btn btn-ghost btn-pill btn-sm" onClick={loadAll}>
          Refresh
        </button>
      </div>

      {toast && (
        <div className={toast.kind === 'err' ? 'alert-error' : 'alert-good'} role="status">
          {toast.text}
        </div>
      )}

      <div className="admin-shell">
        {/* Grouped Purpose Navigation */}
        <aside className="card admin-sidebar" aria-label="Admin navigation">
          <div className="admin-nav-group">
            <span className="admin-nav-label">People</span>
            <button
              type="button"
              className={`admin-nav-item ${section === 'pending' ? 'active' : ''}`}
              onClick={() => setSection('pending')}
            >
              <span>Approvals</span>
              {pendingUsers.length > 0 && <span className="nav-count">{pendingUsers.length}</span>}
            </button>
            <button
              type="button"
              className={`admin-nav-item ${section === 'users' ? 'active' : ''}`}
              onClick={() => setSection('users')}
            >
              <span>Users &amp; Roles</span>
              <span className="nav-count muted-count">{users.length}</span>
            </button>
          </div>

          <div className="admin-nav-group">
            <span className="admin-nav-label">Billing</span>
            <button
              type="button"
              className={`admin-nav-item ${section === 'payments' ? 'active' : ''}`}
              onClick={() => setSection('payments')}
            >
              <span>Payments</span>
              {pendingPayments > 0 && <span className="nav-count">{pendingPayments}</span>}
            </button>
          </div>

          <div className="admin-nav-group">
            <span className="admin-nav-label">Security</span>
            <button
              type="button"
              className={`admin-nav-item ${section === 'alerts' ? 'active' : ''}`}
              onClick={() => setSection('alerts')}
            >
              <span>IP Trespass</span>
              {openAlerts > 0 && <span className="nav-count danger-count">{openAlerts}</span>}
            </button>
          </div>

          <div className="admin-nav-group">
            <span className="admin-nav-label">Content &amp; Leads</span>
            <button
              type="button"
              className={`admin-nav-item ${section === 'inquiries' ? 'active' : ''}`}
              onClick={() => setSection('inquiries')}
            >
              <span>Inquiries</span>
              {newInquiries > 0 && <span className="nav-count">{newInquiries}</span>}
            </button>
            <Link to="/review" className="admin-nav-item">
              <span>RN Question Bank</span>
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </aside>

        {/* Main Workspace */}
        <section className="card admin-main stack-md">
          {loading ? (
            <p className="muted">Loading…</p>
          ) : (
            <>
              {(section === 'pending' || section === 'users') && (
                <>
                  <div className="section-head">
                    <h2 style={{ margin: 0 }}>
                      {section === 'pending' ? 'Pending Approvals' : 'Users & Roles'}
                    </h2>
                    <input
                      type="search"
                      className="admin-search"
                      aria-label="Search users"
                      placeholder="Search name or email…"
                      value={queryText}
                      onChange={(e) => setQueryText(e.target.value)}
                    />
                  </div>

                  {section === 'users' && (
                    <div className="filter-pills" role="group" aria-label="Filter by role">
                      {(['all', 'student', 'reviewer', 'admin'] as const).map((r) => (
                        <button
                          key={r}
                          type="button"
                          className={`pill-btn ${roleFilter === r ? 'active' : ''}`}
                          onClick={() => setRoleFilter(r)}
                        >
                          {r === 'all' ? 'All roles' : r}
                        </button>
                      ))}
                    </div>
                  )}

                  {visibleUsers.length === 0 ? (
                    <p className="muted">
                      {section === 'pending' ? 'No pending approvals.' : 'No matching users.'}
                    </p>
                  ) : (
                    <div className="student-card-list">{visibleUsers.map(renderUserRow)}</div>
                  )}
                </>
              )}

              {section === 'payments' && (
                <>
                  <h2 style={{ margin: 0 }}>Payments</h2>
                  {payments.length === 0 ? (
                    <p className="muted">No payment submissions.</p>
                  ) : (
                    <div className="table-scroll">
                      <table className="clinical-table">
                        <thead>
                          <tr>
                            <th scope="col">Student</th>
                            <th scope="col">Plan &amp; Amount</th>
                            <th scope="col">Reference</th>
                            <th scope="col">Status</th>
                            <th scope="col">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {payments.map((p) => (
                            <tr key={p.id}>
                              <td>
                                <strong>{p.studentName}</strong>
                                <div className="muted small">{p.email}</div>
                              </td>
                              <td>
                                {p.planName} ·{' '}
                                <strong>
                                  {p.currency} {p.amount.toLocaleString()}
                                </strong>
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
                              <td>
                                {p.status === 'pending' ? (
                                  <div className="action-row">
                                    <button
                                      type="button"
                                      className="btn btn-primary btn-pill btn-sm"
                                      disabled={busyId === p.id}
                                      onClick={() =>
                                        run(
                                          p.id,
                                          () => adminApprovePayment(p, reviewerEmail),
                                          `Approved ${p.studentName}.`
                                        )
                                      }
                                    >
                                      Approve
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-danger btn-pill btn-sm"
                                      disabled={busyId === p.id}
                                      onClick={() =>
                                        run(
                                          p.id,
                                          () => adminRejectPayment(p.id, reviewerEmail),
                                          'Rejected.'
                                        )
                                      }
                                    >
                                      Reject
                                    </button>
                                  </div>
                                ) : (
                                  <span className="muted small">—</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}

              {section === 'alerts' && (
                <>
                  <h2 style={{ margin: 0 }}>IP Trespass Alerts</h2>
                  {alerts.length === 0 ? (
                    <p className="muted">No IP alerts.</p>
                  ) : (
                    <div className="table-scroll">
                      <table className="clinical-table">
                        <thead>
                          <tr>
                            <th scope="col">Student</th>
                            <th scope="col">Previous</th>
                            <th scope="col">New Login</th>
                            <th scope="col">Status</th>
                            <th scope="col">Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {alerts.map((a) => (
                            <tr key={a.id}>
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
                                    className="btn btn-warn btn-pill btn-sm"
                                    onClick={() => handleAlertAction(a, 'warn')}
                                  >
                                    Warn
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-ghost btn-pill btn-sm"
                                    onClick={() => handleAlertAction(a, 'hold')}
                                  >
                                    Hold
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-danger btn-pill btn-sm"
                                    onClick={() => handleAlertAction(a, 'block')}
                                  >
                                    Block
                                  </button>
                                  {a.status === 'open' && (
                                    <button
                                      type="button"
                                      className="btn btn-secondary btn-pill btn-sm"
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
                </>
              )}

              {section === 'inquiries' && (
                <>
                  <h2 style={{ margin: 0 }}>Service Inquiries</h2>
                  {inquiries.length === 0 ? (
                    <p className="muted">No inquiries yet.</p>
                  ) : (
                    <div className="table-scroll">
                      <table className="clinical-table">
                        <thead>
                          <tr>
                            <th scope="col">Client</th>
                            <th scope="col">Service</th>
                            <th scope="col">Message</th>
                            <th scope="col">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {inquiries.map((inq) => (
                            <tr key={inq.id}>
                              <td>
                                <strong>{inq.name}</strong>
                                <div className="muted small">{inq.phone}</div>
                                <div className="muted small">{inq.email}</div>
                              </td>
                              <td>{inq.serviceTitle}</td>
                              <td>{inq.message}</td>
                              <td>
                                <select
                                  aria-label={`Status for ${inq.name}`}
                                  className="admin-plan-select"
                                  value={inq.status}
                                  onChange={(e) =>
                                    run(
                                      inq.id,
                                      () =>
                                        adminUpdateInquiryStatus(
                                          inq.id,
                                          e.target.value as ServiceInquiry['status']
                                        ),
                                      'Inquiry updated.'
                                    )
                                  }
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
                </>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
