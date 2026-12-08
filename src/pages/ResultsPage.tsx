import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExhibitPanel } from '../components/ExhibitPanel';
import { QuestionRenderer } from '../components/QuestionRenderer';
import { clientNeedLabel, itemTypeLabel, ncjmmLabel } from '../lib/meta';
import { loadQuestions } from '../lib/store';
import type { Attempt, ClientNeed, NcjmmStep, Question } from '../types';

export function ResultsPage() {
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [questionsById, setQuestionsById] = useState<Record<string, Question>>({});
  const [filterWrong, setFilterWrong] = useState(false);

  useEffect(() => {
    const raw = sessionStorage.getItem('pogi_last_attempt');
    if (raw) {
      setAttempt(JSON.parse(raw) as Attempt);
    }
    loadQuestions({ includeAllStatuses: true }).then(({ questions }) => {
      setQuestionsById(Object.fromEntries(questions.map((q) => [q.id, q])));
    });
  }, []);

  if (!attempt) {
    return (
      <div className="container narrow">
        <div className="card stack-sm">
          <h1>No recent results</h1>
          <p className="muted">Complete a practice or exam session to see your results.</p>
          <Link to="/practice" className="btn btn-primary">
            Start a session
          </Link>
        </div>
      </div>
    );
  }

  const pct = attempt.max > 0 ? Math.round((attempt.earned / attempt.max) * 100) : 0;
  const fullCorrect = attempt.items.filter((i) => i.correct).length;

  const byNeed = new Map<ClientNeed, { earned: number; max: number }>();
  const byNcjmm = new Map<NcjmmStep, { earned: number; max: number }>();

  for (const item of attempt.items) {
    const n = byNeed.get(item.clientNeed) ?? { earned: 0, max: 0 };
    n.earned += item.earned;
    n.max += item.max;
    byNeed.set(item.clientNeed, n);

    if (item.ncjmmStep) {
      const s = byNcjmm.get(item.ncjmmStep) ?? { earned: 0, max: 0 };
      s.earned += item.earned;
      s.max += item.max;
      byNcjmm.set(item.ncjmmStep, s);
    }
  }

  const visibleItems = filterWrong ? attempt.items.filter((i) => !i.correct) : attempt.items;

  return (
    <div className="container stack-lg">
      <section className="card results-hero">
        <div>
          <span className="eyebrow">
            {attempt.mode === 'exam' ? 'Timed Exam Results' : 'Practice Session Results'}
          </span>
          <h1>
            {pct}% <span className="muted">({attempt.earned}/{attempt.max} points)</span>
          </h1>
          <p className="muted">
            {fullCorrect} of {attempt.items.length} questions fully correct ·{' '}
            {Math.max(1, Math.round(attempt.durationSec / 60))} min
          </p>
        </div>
        <div className="hero-actions">
          <Link to="/practice" className="btn btn-primary">
            New session
          </Link>
          <Link to="/analytics" className="btn btn-secondary">
            View all progress
          </Link>
        </div>
      </section>

      <div className="two-col">
        <section className="card stack-sm">
          <h2>By Client Needs</h2>
          <div className="breakdown-list">
            {[...byNeed.entries()].map(([need, val]) => {
              const p = val.max ? Math.round((val.earned / val.max) * 100) : 0;
              return (
                <div key={need} className="breakdown-row">
                  <div className="breakdown-head">
                    <span>{clientNeedLabel(need)}</span>
                    <strong>
                      {p}% ({val.earned}/{val.max})
                    </strong>
                  </div>
                  <progress value={val.earned} max={val.max} />
                </div>
              );
            })}
          </div>
        </section>

        <section className="card stack-sm">
          <h2>By Clinical Judgment (NCJMM)</h2>
          {byNcjmm.size === 0 ? (
            <p className="muted">No NCJMM-tagged items were included in this session.</p>
          ) : (
            <div className="breakdown-list">
              {[...byNcjmm.entries()].map(([step, val]) => {
                const p = val.max ? Math.round((val.earned / val.max) * 100) : 0;
                return (
                  <div key={step} className="breakdown-row">
                    <div className="breakdown-head">
                      <span>{ncjmmLabel(step)}</span>
                      <strong>
                        {p}% ({val.earned}/{val.max})
                      </strong>
                    </div>
                    <progress value={val.earned} max={val.max} />
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <section className="stack-md">
        <div className="section-head">
          <h2>Question-by-question review</h2>
          <label className="checkbox-inline">
            <input
              type="checkbox"
              checked={filterWrong}
              onChange={(e) => setFilterWrong(e.target.checked)}
            />
            <span>Show missed / partial only</span>
          </label>
        </div>

        {visibleItems.length === 0 ? (
          <div className="card">You got every question right in this session!</div>
        ) : (
          visibleItems.map((item, idx) => {
            const q = questionsById[item.questionId];
            if (!q) return null;
            return (
              <article key={item.questionId} className="card stack-sm">
                <div className="q-tags">
                  <span className="tag">#{idx + 1} · {q.id}</span>
                  <span className="tag">{q.label ?? itemTypeLabel(q.type)}</span>
                  <span className="tag">{clientNeedLabel(q.clientNeed)}</span>
                  <span className={`badge ${item.correct ? 'badge-good' : 'badge-bad'}`}>
                    {item.earned}/{item.max} pts
                  </span>
                </div>
                {q.exhibit && <ExhibitPanel exhibit={q.exhibit} />}
                <QuestionRenderer
                  question={q}
                  response={item.response}
                  onChange={() => {}}
                  showAnswer
                  disabled
                />
              </article>
            );
          })
        )}
      </section>
    </div>
  );
}
