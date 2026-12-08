import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { loadQuestions } from '../lib/store';
import { useAuth } from '../contexts/AuthContext';
import type { Question } from '../types';

export function HomePage() {
  const { canReview } = useAuth();
  const [stats, setStats] = useState({ total: 30, published: 0, caseStudies: 1 });

  useEffect(() => {
    loadQuestions({ includeAllStatuses: true }).then(({ questions, caseStudies }) => {
      const published = questions.filter((q: Question) => q.status === 'published').length;
      setStats({ total: questions.length, published, caseStudies: caseStudies.length });
    });
  }, []);

  return (
    <div className="container stack-lg">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Next Generation NCLEX-RN® Prep</span>
          <h1>Practice clinical judgment before exam day.</h1>
          <p className="lead">
            POGI Academy gives nursing students original NCLEX-RN practice questions across all 8
            Client Needs categories, complete with Next Generation item types, unfolding case
            studies, and option-by-option rationales reviewed by a Registered Nurse.
          </p>
          <div className="hero-actions">
            <Link to="/practice" className="btn btn-primary btn-lg">
              Start practicing
            </Link>
            <Link to="/practice?mode=exam" className="btn btn-secondary btn-lg">
              Take timed mock exam
            </Link>
            {canReview && (
              <Link to="/review" className="btn btn-ghost btn-lg">
                Open RN Review Panel
              </Link>
            )}
          </div>
        </div>

        <div className="hero-card" aria-label="Question bank summary">
          <h2>Pilot Question Bank</h2>
          <dl className="stat-grid">
            <div>
              <dt>Total items</dt>
              <dd>{stats.total}</dd>
            </div>
            <div>
              <dt>Published</dt>
              <dd>{stats.published}</dd>
            </div>
            <div>
              <dt>NGN item types</dt>
              <dd>7</dd>
            </div>
            <div>
              <dt>Unfolding cases</dt>
              <dd>{stats.caseStudies}</dd>
            </div>
          </dl>
          <p className="muted small">
            All 30 pilot questions start as <strong>Draft</strong> until approved by the RN reviewer
            in the Review Panel. In demo mode you can practice them immediately.
          </p>
        </div>
      </section>

      <section className="feature-grid" aria-label="Key features">
        <article className="card">
          <h3>Every NGN item type</h3>
          <p>
            Practice multiple choice, SATA, ordered response, matrix/grid, drop-down cloze,
            highlight, trend, bow-tie, and 6-step unfolding case studies.
          </p>
        </article>
        <article className="card">
          <h3>NCSBN-style partial credit</h3>
          <p>
            SATA and highlight items use +/− scoring, while matrix, cloze, and bow-tie items award
            partial credit per correct entry—just like the real exam.
          </p>
        </article>
        <article className="card">
          <h3>Rationale for every option</h3>
          <p>
            Learn not only why the right answer is correct, but why each distractor is wrong, with
            study tips and clinical guideline references.
          </p>
        </article>
        <article className="card">
          <h3>Client Needs & NCJMM analytics</h3>
          <p>
            Track your accuracy across all 8 Client Needs categories and all 6 Clinical Judgment
            Measurement Model steps to target weak areas.
          </p>
        </article>
      </section>
    </div>
  );
}
