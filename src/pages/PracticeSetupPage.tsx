import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CLIENT_NEEDS, ITEM_TYPES } from '../lib/meta';
import { loadQuestions } from '../lib/store';
import type { CaseStudy, ClientNeed, ItemType, Question } from '../types';

export function PracticeSetupPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [allQuestions, setAllQuestions] = useState<Question[]>([]);
  const [caseStudies, setCaseStudies] = useState<CaseStudy[]>([]);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'practice' | 'exam'>(
    searchParams.get('mode') === 'exam' ? 'exam' : 'practice'
  );
  const [selectedNeeds, setSelectedNeeds] = useState<ClientNeed[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<ItemType[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState<string>('');
  const [count, setCount] = useState(15);

  useEffect(() => {
    loadQuestions({ includeAllStatuses: true }).then(({ questions, caseStudies: cs }) => {
      const published = questions.filter((q) => q.status === 'published');
      setAllQuestions(published.length > 0 ? published : questions.filter((q) => q.status !== 'rejected'));
      setCaseStudies(cs);
      setLoading(false);
    });
  }, []);

  const filtered = useMemo(() => {
    return allQuestions.filter((q) => {
      if (selectedCaseId) return q.caseStudyId === selectedCaseId;
      if (selectedNeeds.length > 0 && !selectedNeeds.includes(q.clientNeed)) return false;
      if (selectedTypes.length > 0 && !selectedTypes.includes(q.type)) return false;
      return true;
    });
  }, [allQuestions, selectedNeeds, selectedTypes, selectedCaseId]);

  const toggleNeed = (id: ClientNeed) =>
    setSelectedNeeds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const toggleType = (id: ItemType) =>
    setSelectedTypes((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const startSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (filtered.length === 0) return;

    const pool = selectedCaseId
      ? [...filtered].sort((a, b) => (a.caseStep ?? 0) - (b.caseStep ?? 0))
      : filtered.slice(0, Math.min(count, filtered.length));

    sessionStorage.setItem(
      'pogi_active_session',
      JSON.stringify({
        mode,
        questionIds: pool.map((q) => q.id),
        startedAt: new Date().toISOString(),
      })
    );
    navigate('/session');
  };

  return (
    <div className="container narrow stack-md">
      <div className="page-head">
        <h1>Build your practice session</h1>
        <p className="muted">
          Choose Practice Mode for immediate option-by-option rationales, or Exam Mode for a timed
          run with answers revealed at the end.
        </p>
      </div>

      {loading ? (
        <div className="card">Loading question bank…</div>
      ) : (
        <form className="card stack-md" onSubmit={startSession}>
          <fieldset className="field-group">
            <legend>Session mode</legend>
            <div className="segmented">
              <label className={`seg-option ${mode === 'practice' ? 'active' : ''}`}>
                <input
                  type="radio"
                  name="mode"
                  value="practice"
                  checked={mode === 'practice'}
                  onChange={() => setMode('practice')}
                />
                <span>
                  <strong>Practice (Tutor)</strong>
                  <small>See rationales right after each question</small>
                </span>
              </label>
              <label className={`seg-option ${mode === 'exam' ? 'active' : ''}`}>
                <input
                  type="radio"
                  name="mode"
                  value="exam"
                  checked={mode === 'exam'}
                  onChange={() => setMode('exam')}
                />
                <span>
                  <strong>Timed Exam</strong>
                  <small>Timer enabled; rationales shown after submission</small>
                </span>
              </label>
            </div>
          </fieldset>

          {caseStudies.length > 0 && (
            <div className="field">
              <label htmlFor="case-select">Unfolding Case Study (optional)</label>
              <select
                id="case-select"
                className="cloze-select"
                value={selectedCaseId}
                onChange={(e) => setSelectedCaseId(e.target.value)}
              >
                <option value="">All questions (custom mix)</option>
                {caseStudies.map((cs) => (
                  <option key={cs.id} value={cs.id}>
                    {cs.id}: {cs.title} (6-step NGN case)
                  </option>
                ))}
              </select>
            </div>
          )}

          {!selectedCaseId && (
            <>
              <fieldset className="field-group">
                <legend>
                  Client Needs categories{' '}
                  <span className="muted small">(leave empty for all)</span>
                </legend>
                <div className="chip-grid">
                  {CLIENT_NEEDS.map((need) => {
                    const checked = selectedNeeds.includes(need.id);
                    const avail = allQuestions.filter((q) => q.clientNeed === need.id).length;
                    return (
                      <label key={need.id} className={`chip-check ${checked ? 'active' : ''}`}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleNeed(need.id)}
                        />
                        <span>
                          {need.label} <small>({avail})</small>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className="field-group">
                <legend>
                  Item types <span className="muted small">(leave empty for all)</span>
                </legend>
                <div className="chip-grid">
                  {ITEM_TYPES.map((t) => {
                    const checked = selectedTypes.includes(t.id);
                    const avail = allQuestions.filter((q) => q.type === t.id).length;
                    return (
                      <label key={t.id} className={`chip-check ${checked ? 'active' : ''}`}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleType(t.id)}
                        />
                        <span>
                          {t.label} <small>({avail})</small>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="field-group">
                <label htmlFor="q-count">
                  Number of questions: <strong>{Math.min(count, filtered.length)}</strong>{' '}
                  <span className="muted">({filtered.length} matching)</span>
                </label>
                <input
                  id="q-count"
                  type="range"
                  min={1}
                  max={Math.max(1, filtered.length)}
                  value={Math.min(count, Math.max(1, filtered.length))}
                  onChange={(e) => setCount(Number(e.target.value))}
                />
              </div>
            </>
          )}

          <div className="form-actions">
            <button type="submit" className="btn btn-primary btn-lg" disabled={filtered.length === 0}>
              Start {mode === 'exam' ? 'Exam' : 'Practice'} ({selectedCaseId ? filtered.length : Math.min(count, filtered.length)} questions)
            </button>
            {(selectedNeeds.length > 0 || selectedTypes.length > 0 || selectedCaseId) && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setSelectedNeeds([]);
                  setSelectedTypes([]);
                  setSelectedCaseId('');
                }}
              >
                Reset filters
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
