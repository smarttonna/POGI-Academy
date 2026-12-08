import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ExhibitPanel } from '../components/ExhibitPanel';
import { QuestionRenderer } from '../components/QuestionRenderer';
import { useAuth } from '../contexts/AuthContext';
import { clientNeedLabel, itemTypeLabel, ncjmmLabel } from '../lib/meta';
import { initialResponse, isAnswered, scoreQuestion } from '../lib/scoring';
import { loadQuestions, saveAttempt } from '../lib/store';
import type { AttemptItem, CaseStudy, Question, Response } from '../types';

interface ActiveSessionConfig {
  mode: 'practice' | 'exam';
  questionIds: string[];
  startedAt: string;
}

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function SessionPage() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [config, setConfig] = useState<ActiveSessionConfig | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [caseStudies, setCaseStudies] = useState<CaseStudy[]>([]);
  const [index, setIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, Response>>({});
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [elapsedSec, setElapsedSec] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const raw = sessionStorage.getItem('pogi_active_session');
    if (!raw) {
      setLoading(false);
      return;
    }
    const parsed = JSON.parse(raw) as ActiveSessionConfig;
    setConfig(parsed);

    loadQuestions({ includeAllStatuses: true }).then(({ questions: allQ, caseStudies: allC }) => {
      const byId = Object.fromEntries(allQ.map((q) => [q.id, q]));
      const ordered = parsed.questionIds.map((id) => byId[id]).filter(Boolean);
      setQuestions(ordered);
      setCaseStudies(allC);
      const init: Record<string, Response> = {};
      for (const q of ordered) init[q.id] = initialResponse(q);
      setResponses(init);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (loading || questions.length === 0) return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [loading, questions.length]);

  const current = questions[index];
  const activeCase = useMemo(
    () => (current?.caseStudyId ? caseStudies.find((c) => c.id === current.caseStudyId) : undefined),
    [current, caseStudies]
  );

  // For unfolding case studies, keep the latest exhibit available on subsequent steps if a step doesn't define its own.
  const activeExhibit = useMemo(() => {
    if (!current) return undefined;
    if (current.exhibit) return current.exhibit;
    if (!current.caseStudyId) return undefined;
    for (let i = index - 1; i >= 0; i--) {
      if (questions[i].caseStudyId === current.caseStudyId && questions[i].exhibit) {
        return questions[i].exhibit;
      }
    }
    return undefined;
  }, [current, index, questions]);

  if (loading) {
    return <div className="container"><div className="card">Loading session…</div></div>;
  }

  if (!config || questions.length === 0 || !current) {
    return (
      <div className="container narrow">
        <div className="card stack-sm">
          <h1>No active session</h1>
          <p className="muted">Configure a practice or exam session first.</p>
          <Link to="/practice" className="btn btn-primary">
            Go to Practice Setup
          </Link>
        </div>
      </div>
    );
  }

  const isPractice = config.mode === 'practice';
  const currentResponse = responses[current.id] ?? null;
  const currentChecked = Boolean(checkedIds[current.id]);
  const answeredCount = questions.filter((q) => isAnswered(q, responses[q.id])).length;

  const handleCheck = () => {
    setCheckedIds((prev) => ({ ...prev, [current.id]: true }));
  };

  const handleToggleFlag = () => {
    setFlaggedIds((prev) => ({ ...prev, [current.id]: !prev[current.id] }));
  };

  const handleFinish = async () => {
    setSubmitting(true);
    const items: AttemptItem[] = questions.map((q) => {
      const r = responses[q.id] ?? null;
      const s = scoreQuestion(q, r);
      return {
        questionId: q.id,
        type: q.type,
        clientNeed: q.clientNeed,
        ncjmmStep: q.ncjmmStep,
        response: r,
        earned: s.earned,
        max: s.max,
        correct: s.correct,
      };
    });

    const earned = items.reduce((a, b) => a + b.earned, 0);
    const max = items.reduce((a, b) => a + b.max, 0);

    const saved = await saveAttempt(
      {
        mode: config.mode,
        startedAt: config.startedAt,
        finishedAt: new Date().toISOString(),
        durationSec: elapsedSec,
        items,
        earned,
        max,
      },
      user?.uid
    );

    sessionStorage.setItem('pogi_last_attempt', JSON.stringify(saved));
    sessionStorage.removeItem('pogi_active_session');
    navigate('/results');
  };

  return (
    <div className="container stack-md">
      <div className="session-bar">
        <div className="session-meta">
          <span className="badge badge-neutral">
            {isPractice ? 'Practice Mode' : 'Timed Exam'}
          </span>
          <strong>
            Question {index + 1} of {questions.length}
          </strong>
          <span className="muted">({answeredCount} answered)</span>
        </div>

        <div className="session-actions">
          <span className="timer" aria-label="Elapsed time">
            ⏱ {formatTime(elapsedSec)}
          </span>
          <button
            type="button"
            className={`btn btn-sm ${flaggedIds[current.id] ? 'btn-warn' : 'btn-ghost'}`}
            onClick={handleToggleFlag}
            aria-pressed={Boolean(flaggedIds[current.id])}
          >
            {flaggedIds[current.id] ? '★ Flagged' : '☆ Flag'}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={submitting}
            onClick={handleFinish}
          >
            {submitting ? 'Saving…' : 'Finish & Score'}
          </button>
        </div>
      </div>

      <progress
        className="session-progress"
        value={index + 1}
        max={questions.length}
        aria-label={`Question ${index + 1} of ${questions.length}`}
      />

      {activeCase && (
        <div className="case-banner">
          <div className="case-banner-head">
            <strong>Unfolding Case Study: {activeCase.title}</strong>
            {current.caseStep && (
              <span className="badge badge-accent">
                Step {current.caseStep} of 6
                {current.ncjmmStep ? ` · ${ncjmmLabel(current.ncjmmStep)}` : ''}
              </span>
            )}
          </div>
          <p>{activeCase.intro}</p>
        </div>
      )}

      <div className={`session-layout ${activeExhibit ? 'has-exhibit' : ''}`}>
        {activeExhibit && <ExhibitPanel exhibit={activeExhibit} />}

        <article className="card question-card">
          <div className="q-tags">
            <span className="tag">{current.id}</span>
            <span className="tag">{current.label ?? itemTypeLabel(current.type)}</span>
            <span className="tag">{clientNeedLabel(current.clientNeed)}</span>
            {current.ncjmmStep && <span className="tag tag-accent">{ncjmmLabel(current.ncjmmStep)}</span>}
          </div>

          <QuestionRenderer
            question={current}
            response={currentResponse}
            onChange={(next) => setResponses((prev) => ({ ...prev, [current.id]: next }))}
            showAnswer={isPractice && currentChecked}
          />

          <div className="q-footer">
            <button
              type="button"
              className="btn btn-ghost"
              disabled={index === 0}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
            >
              ← Previous
            </button>

            <div className="q-footer-right">
              {isPractice && !currentChecked && (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={!isAnswered(current, currentResponse)}
                  onClick={handleCheck}
                >
                  Check answer
                </button>
              )}

              {index < questions.length - 1 ? (
                <button
                  type="button"
                  className={isPractice && !currentChecked ? 'btn btn-secondary' : 'btn btn-primary'}
                  onClick={() => setIndex((i) => Math.min(questions.length - 1, i + 1))}
                >
                  Next →
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={submitting}
                  onClick={handleFinish}
                >
                  {submitting ? 'Saving…' : 'Submit & View Results'}
                </button>
              )}
            </div>
          </div>
        </article>
      </div>

      <nav className="q-navigator" aria-label="Question navigator">
        {questions.map((q, i) => {
          const answered = isAnswered(q, responses[q.id]);
          const flagged = Boolean(flaggedIds[q.id]);
          const checked = isPractice && Boolean(checkedIds[q.id]);
          const score = checked ? scoreQuestion(q, responses[q.id]) : null;
          const statusClass = score
            ? score.correct
              ? 'nav-good'
              : 'nav-bad'
            : answered
              ? 'nav-answered'
              : '';
          return (
            <button
              key={q.id}
              type="button"
              className={`nav-pill ${i === index ? 'current' : ''} ${statusClass} ${flagged ? 'flagged' : ''}`}
              aria-current={i === index ? 'step' : undefined}
              onClick={() => setIndex(i)}
            >
              {i + 1}
              {flagged && <span className="visually-hidden"> (flagged)</span>}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
