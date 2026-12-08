import { useEffect, useMemo, useState } from 'react';
import { ExhibitPanel } from '../components/ExhibitPanel';
import { QuestionRenderer } from '../components/QuestionRenderer';
import { useAuth } from '../contexts/AuthContext';
import { clientNeedLabel, itemTypeLabel, STATUS_LABEL } from '../lib/meta';
import { initialResponse } from '../lib/scoring';
import { loadQuestions, updateQuestionReview } from '../lib/store';
import type { CaseStudy, Question, ReviewStatus } from '../types';

export function ReviewPage() {
  const { canReview, profile, demoMode } = useAuth();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [caseStudies, setCaseStudies] = useState<CaseStudy[]>([]);
  const [statusFilter, setStatusFilter] = useState<ReviewStatus | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    loadQuestions({ includeAllStatuses: true }).then(({ questions: qs, caseStudies: cs }) => {
      setQuestions(qs);
      setCaseStudies(cs);
      if (qs[0]) {
        setSelectedId(qs[0].id);
        setNotes(qs[0].reviewNotes ?? '');
      }
    });
  }, []);

  const filtered = useMemo(
    () => (statusFilter === 'all' ? questions : questions.filter((q) => q.status === statusFilter)),
    [questions, statusFilter]
  );

  const selected = questions.find((q) => q.id === selectedId) ?? filtered[0];

  const counts = useMemo(() => {
    const c: Record<ReviewStatus, number> = { draft: 0, reviewed: 0, published: 0, rejected: 0 };
    for (const q of questions) c[q.status]++;
    return c;
  }, [questions]);

  if (!canReview) {
    return (
      <div className="container narrow">
        <div className="card stack-sm">
          <h1>RN Review Panel</h1>
          <p className="muted">
            This screen is restricted to RN Reviewers and Admins.
            {demoMode
              ? ' Switch to "RN Reviewer view" in the top banner to preview it.'
              : ' Ask an admin to set your role to "reviewer" in Firestore.'}
          </p>
        </div>
      </div>
    );
  }

  const applyStatus = async (status: ReviewStatus) => {
    if (!selected) return;
    setSaving(true);
    const patch = {
      status,
      reviewNotes: notes,
      reviewedBy: profile?.displayName || profile?.email || 'RN Reviewer',
      reviewedAt: new Date().toISOString(),
    };
    await updateQuestionReview(selected.id, patch);
    setQuestions((prev) => prev.map((q) => (q.id === selected.id ? { ...q, ...patch } : q)));
    setToast(`${selected.id} marked as ${status}.`);
    setSaving(false);
  };

  const exportJson = () => {
    const payload = {
      batch: 'batch-001',
      createdAt: new Date().toISOString().slice(0, 10),
      caseStudies,
      questions,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'batch-001-reviewed.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container stack-md">
      <div className="section-head">
        <div>
          <h1>RN Clinical Review Panel</h1>
          <p className="muted">
            Review every question, verify clinical accuracy, leave notes, and publish approved items
            for students.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={exportJson}>
          Export reviewed JSON
        </button>
      </div>

      <div className="filter-pills" role="group" aria-label="Filter by review status">
        {(['all', 'draft', 'reviewed', 'published', 'rejected'] as const).map((st) => (
          <button
            key={st}
            type="button"
            className={`pill-btn ${statusFilter === st ? 'active' : ''}`}
            onClick={() => setStatusFilter(st)}
          >
            {st === 'all' ? `All (${questions.length})` : `${st} (${counts[st]})`}
          </button>
        ))}
      </div>

      {toast && (
        <div className="alert-good" role="status">
          {toast}
        </div>
      )}

      <div className="review-layout">
        <aside className="review-list" aria-label="Questions list">
          {filtered.map((q) => (
            <button
              key={q.id}
              type="button"
              className={`review-list-item ${selected?.id === q.id ? 'active' : ''}`}
              onClick={() => {
                setSelectedId(q.id);
                setNotes(q.reviewNotes ?? '');
                setToast('');
              }}
            >
              <div className="review-list-top">
                <strong>{q.id}</strong>
                <span className={`status-dot status-${q.status}`}>{q.status}</span>
              </div>
              <span className="review-list-topic">{q.topic}</span>
              <small className="muted">{itemTypeLabel(q.type)}</small>
            </button>
          ))}
        </aside>

        {selected && (
          <article className="card stack-md">
            <div className="q-tags">
              <span className="tag">{selected.id}</span>
              <span className="tag">{selected.label ?? itemTypeLabel(selected.type)}</span>
              <span className="tag">{clientNeedLabel(selected.clientNeed)}</span>
              <span className="tag">Difficulty {selected.difficulty}/5</span>
              <span className={`badge status-badge-${selected.status}`}>
                {STATUS_LABEL[selected.status]}
              </span>
            </div>

            {selected.exhibit && <ExhibitPanel exhibit={selected.exhibit} />}

            <QuestionRenderer
              question={selected}
              response={initialResponse(selected)}
              onChange={() => {}}
              showAnswer
              disabled
            />

            <div className="review-controls stack-sm">
              <div className="field">
                <label htmlFor="review-notes">RN Reviewer notes (optional)</label>
                <textarea
                  id="review-notes"
                  rows={3}
                  value={notes}
                  placeholder="Note any clinical edits, lab range updates, or wording changes…"
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={saving}
                  onClick={() => applyStatus('published')}
                >
                  Approve & Publish
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={saving}
                  onClick={() => applyStatus('reviewed')}
                >
                  Mark Reviewed
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={saving}
                  onClick={() => applyStatus('rejected')}
                >
                  Reject / Needs Edit
                </button>
              </div>
            </div>
          </article>
        )}
      </div>
    </div>
  );
}
