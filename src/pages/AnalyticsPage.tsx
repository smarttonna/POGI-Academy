import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { CLIENT_NEEDS, NCJMM_STEPS } from '../lib/meta';
import { loadAttempts } from '../lib/store';
import type { Attempt } from '../types';

export function AnalyticsPage() {
  const { user } = useAuth();
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAttempts(user?.uid).then((list) => {
      setAttempts(list);
      setLoading(false);
    });
  }, [user?.uid]);

  const allItems = attempts.flatMap((a) => a.items);
  const totalEarned = allItems.reduce((s, i) => s + i.earned, 0);
  const totalMax = allItems.reduce((s, i) => s + i.max, 0);
  const overallPct = totalMax > 0 ? Math.round((totalEarned / totalMax) * 100) : 0;

  return (
    <div className="container stack-lg">
      <div className="page-head">
        <h1>Your Progress & Analytics</h1>
        <p className="muted">
          Track performance across all 8 NCLEX-RN Client Needs categories and the 6 Clinical
          Judgment steps.
        </p>
      </div>

      {loading ? (
        <div className="card">Loading your history…</div>
      ) : attempts.length === 0 ? (
        <div className="card stack-sm">
          <h2>No completed sessions yet</h2>
          <p className="muted">
            Finish a practice or exam session and your performance breakdown will appear here.
          </p>
          <Link to="/practice" className="btn btn-primary">
            Start practicing
          </Link>
        </div>
      ) : (
        <>
          <section className="stat-strip">
            <div className="card stat-tile">
              <span className="muted small">Sessions completed</span>
              <strong>{attempts.length}</strong>
            </div>
            <div className="card stat-tile">
              <span className="muted small">Questions answered</span>
              <strong>{allItems.length}</strong>
            </div>
            <div className="card stat-tile">
              <span className="muted small">Overall score</span>
              <strong>{overallPct}%</strong>
            </div>
          </section>

          <div className="two-col">
            <section className="card stack-sm">
              <h2>Client Needs Mastery</h2>
              <div className="breakdown-list">
                {CLIENT_NEEDS.map((need) => {
                  const items = allItems.filter((i) => i.clientNeed === need.id);
                  const earned = items.reduce((s, i) => s + i.earned, 0);
                  const max = items.reduce((s, i) => s + i.max, 0);
                  const pct = max > 0 ? Math.round((earned / max) * 100) : null;
                  return (
                    <div key={need.id} className="breakdown-row">
                      <div className="breakdown-head">
                        <span>{need.label}</span>
                        <strong>{pct === null ? '—' : `${pct}% (${earned}/${max})`}</strong>
                      </div>
                      <progress value={earned} max={Math.max(1, max)} />
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="card stack-sm">
              <h2>Clinical Judgment (NCJMM)</h2>
              <div className="breakdown-list">
                {NCJMM_STEPS.map((step) => {
                  const items = allItems.filter((i) => i.ncjmmStep === step.id);
                  const earned = items.reduce((s, i) => s + i.earned, 0);
                  const max = items.reduce((s, i) => s + i.max, 0);
                  const pct = max > 0 ? Math.round((earned / max) * 100) : null;
                  return (
                    <div key={step.id} className="breakdown-row">
                      <div className="breakdown-head">
                        <span>{step.label}</span>
                        <strong>{pct === null ? '—' : `${pct}% (${earned}/${max})`}</strong>
                      </div>
                      <progress value={earned} max={Math.max(1, max)} />
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          <section className="card stack-sm">
            <h2>Recent Sessions</h2>
            <div className="table-scroll">
              <table className="clinical-table">
                <caption className="visually-hidden">Completed practice and exam sessions</caption>
                <thead>
                  <tr>
                    <th scope="col">Date</th>
                    <th scope="col">Mode</th>
                    <th scope="col">Questions</th>
                    <th scope="col">Score</th>
                    <th scope="col">Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {attempts.map((a) => {
                    const p = a.max ? Math.round((a.earned / a.max) * 100) : 0;
                    return (
                      <tr key={a.id}>
                        <td>{new Date(a.finishedAt).toLocaleString()}</td>
                        <td>{a.mode === 'exam' ? 'Timed Exam' : 'Practice'}</td>
                        <td>{a.items.length}</td>
                        <td>
                          <strong>{p}%</strong> ({a.earned}/{a.max})
                        </td>
                        <td>{Math.max(1, Math.round(a.durationSec / 60))} min</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
