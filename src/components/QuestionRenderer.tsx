import { Fragment, useId } from 'react';
import type {
  BowtieQuestion,
  BowtieResponse,
  ClozeQuestion,
  HighlightQuestion,
  MatrixQuestion,
  McqQuestion,
  OrderedQuestion,
  Question,
  Response,
  SataQuestion,
} from '../types';
import { SCORING_NOTE } from '../lib/meta';
import { scoreQuestion } from '../lib/scoring';

interface Props {
  question: Question;
  response: Response;
  onChange: (next: Response) => void;
  showAnswer: boolean;
  disabled?: boolean;
}

export function QuestionRenderer({ question, response, onChange, showAnswer, disabled }: Props) {
  const locked = Boolean(disabled || showAnswer);

  return (
    <div className="question-body">
      <p className="question-stem">{question.stem}</p>

      {question.type === 'mcq' && (
        <McqInput q={question} value={response as string | null} onChange={onChange} locked={locked} showAnswer={showAnswer} />
      )}
      {question.type === 'sata' && (
        <SataInput q={question} value={(response as string[]) ?? []} onChange={onChange} locked={locked} showAnswer={showAnswer} />
      )}
      {question.type === 'ordered' && (
        <OrderedInput q={question} value={(response as string[]) ?? []} onChange={onChange} locked={locked} showAnswer={showAnswer} />
      )}
      {question.type === 'matrix' && (
        <MatrixInput
          q={question}
          value={(response as Record<string, string | string[]>) ?? {}}
          onChange={onChange}
          locked={locked}
          showAnswer={showAnswer}
        />
      )}
      {question.type === 'cloze' && (
        <ClozeInput
          q={question}
          value={(response as Record<string, string>) ?? {}}
          onChange={onChange}
          locked={locked}
          showAnswer={showAnswer}
        />
      )}
      {question.type === 'highlight' && (
        <HighlightInput q={question} value={(response as string[]) ?? []} onChange={onChange} locked={locked} showAnswer={showAnswer} />
      )}
      {question.type === 'bowtie' && (
        <BowtieInput
          q={question}
          value={(response as BowtieResponse) ?? { condition: [], actions: [], parameters: [] }}
          onChange={onChange}
          locked={locked}
          showAnswer={showAnswer}
        />
      )}

      {showAnswer && <RationaleBox question={question} response={response} />}
    </div>
  );
}

/* ---------- MCQ ---------- */
function McqInput({
  q,
  value,
  onChange,
  locked,
  showAnswer,
}: {
  q: McqQuestion;
  value: string | null;
  onChange: (v: Response) => void;
  locked: boolean;
  showAnswer: boolean;
}) {
  const name = useId();
  return (
    <fieldset className="option-fieldset">
      <legend className="visually-hidden">Choose one answer</legend>
      {q.options.map((opt) => {
        const checked = value === opt.id;
        const isCorrect = opt.id === q.correct;
        const stateClass = showAnswer
          ? isCorrect
            ? 'is-correct'
            : checked
              ? 'is-wrong'
              : ''
          : checked
            ? 'is-selected'
            : '';

        return (
          <div key={opt.id} className={`option-card ${stateClass}`}>
            <label className="option-label">
              <input
                type="radio"
                name={name}
                value={opt.id}
                checked={checked}
                disabled={locked}
                onChange={() => onChange(opt.id)}
              />
              <span className="option-text">
                <strong className="option-key">{opt.id.toUpperCase()}.</strong> {opt.text}
              </span>
              {showAnswer && isCorrect && <span className="badge badge-good">Correct</span>}
              {showAnswer && checked && !isCorrect && <span className="badge badge-bad">Your choice</span>}
            </label>
            {showAnswer && opt.rationale && <p className="option-rationale">{opt.rationale}</p>}
          </div>
        );
      })}
    </fieldset>
  );
}

/* ---------- SATA ---------- */
function SataInput({
  q,
  value,
  onChange,
  locked,
  showAnswer,
}: {
  q: SataQuestion;
  value: string[];
  onChange: (v: Response) => void;
  locked: boolean;
  showAnswer: boolean;
}) {
  const toggle = (id: string) => {
    const next = value.includes(id) ? value.filter((x) => x !== id) : [...value, id];
    onChange(next);
  };

  return (
    <fieldset className="option-fieldset">
      <legend className="visually-hidden">Select all that apply</legend>
      {q.options.map((opt) => {
        const checked = value.includes(opt.id);
        const isCorrect = q.correct.includes(opt.id);
        const stateClass = showAnswer
          ? isCorrect
            ? 'is-correct'
            : checked
              ? 'is-wrong'
              : ''
          : checked
            ? 'is-selected'
            : '';

        return (
          <div key={opt.id} className={`option-card ${stateClass}`}>
            <label className="option-label">
              <input
                type="checkbox"
                checked={checked}
                disabled={locked}
                onChange={() => toggle(opt.id)}
              />
              <span className="option-text">{opt.text}</span>
              {showAnswer && isCorrect && checked && <span className="badge badge-good">+1 Correct</span>}
              {showAnswer && isCorrect && !checked && <span className="badge badge-warn">Missed</span>}
              {showAnswer && !isCorrect && checked && <span className="badge badge-bad">−1 Incorrect</span>}
            </label>
            {showAnswer && opt.rationale && <p className="option-rationale">{opt.rationale}</p>}
          </div>
        );
      })}
    </fieldset>
  );
}

/* ---------- Ordered Response ---------- */
function OrderedInput({
  q,
  value,
  onChange,
  locked,
  showAnswer,
}: {
  q: OrderedQuestion;
  value: string[];
  onChange: (v: Response) => void;
  locked: boolean;
  showAnswer: boolean;
}) {
  const order = value.length === q.items.length ? value : q.items.map((i) => i.id);
  const byId = Object.fromEntries(q.items.map((i) => [i.id, i]));

  const move = (idx: number, delta: number) => {
    const target = idx + delta;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    [next[idx], next[target]] = [next[target], next[idx]];
    onChange(next);
  };

  return (
    <div className="ordered-wrap">
      <p className="helper-note">Use the Up and Down buttons to arrange the steps from first (1) to last ({order.length}).</p>
      <ol className="ordered-list">
        {order.map((id, idx) => {
          const item = byId[id];
          if (!item) return null;
          const correctPos = q.correctOrder.indexOf(id);
          const isMatch = correctPos === idx;
          const stateClass = showAnswer ? (isMatch ? 'is-correct' : 'is-wrong') : '';
          return (
            <li key={id} className={`ordered-item ${stateClass}`}>
              <span className="ordered-num">{idx + 1}</span>
              <div className="ordered-content">
                <span>{item.text}</span>
                {showAnswer && (
                  <small className="ordered-hint">
                    Correct position: #{correctPos + 1}
                    {item.rationale ? ` — ${item.rationale}` : ''}
                  </small>
                )}
              </div>
              {!locked && (
                <div className="ordered-controls">
                  <button
                    type="button"
                    className="btn-icon"
                    aria-label={`Move "${item.text}" up`}
                    disabled={idx === 0}
                    onClick={() => move(idx, -1)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="btn-icon"
                    aria-label={`Move "${item.text}" down`}
                    disabled={idx === order.length - 1}
                    onClick={() => move(idx, 1)}
                  >
                    ↓
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ---------- Matrix / Grid ---------- */
function MatrixInput({
  q,
  value,
  onChange,
  locked,
  showAnswer,
}: {
  q: MatrixQuestion;
  value: Record<string, string | string[]>;
  onChange: (v: Response) => void;
  locked: boolean;
  showAnswer: boolean;
}) {
  const uid = useId();

  const selectSingle = (rowId: string, colId: string) => {
    onChange({ ...value, [rowId]: colId });
  };

  const toggleMultiple = (rowId: string, colId: string) => {
    const cur = Array.isArray(value[rowId]) ? (value[rowId] as string[]) : [];
    const next = cur.includes(colId) ? cur.filter((x) => x !== colId) : [...cur, colId];
    onChange({ ...value, [rowId]: next });
  };

  return (
    <div className="table-scroll">
      <table className="matrix-table">
        <caption className="visually-hidden">Matrix question</caption>
        <thead>
          <tr>
            <th scope="col">Finding / Statement</th>
            {q.columns.map((col) => (
              <th key={col.id} scope="col" className="matrix-col-head">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {q.rows.map((row) => {
            const cur = value[row.id];
            const isRowCorrect =
              q.mode === 'single'
                ? cur === row.correct
                : Array.isArray(cur) &&
                  Array.isArray(row.correct) &&
                  cur.length === row.correct.length &&
                  row.correct.every((c) => cur.includes(c));

            return (
              <Fragment key={row.id}>
                <tr className={showAnswer ? (isRowCorrect ? 'row-correct' : 'row-wrong') : ''}>
                  <th scope="row" className="matrix-row-head">
                    {row.text}
                  </th>
                  {q.columns.map((col) => {
                    const checked =
                      q.mode === 'single'
                        ? cur === col.id
                        : Array.isArray(cur) && cur.includes(col.id);
                    const isColCorrect = Array.isArray(row.correct)
                      ? row.correct.includes(col.id)
                      : row.correct === col.id;
                    return (
                      <td
                        key={col.id}
                        className={`matrix-cell ${showAnswer && isColCorrect ? 'cell-correct' : ''}`}
                      >
                        <label className="matrix-hit">
                          <input
                            type={q.mode === 'single' ? 'radio' : 'checkbox'}
                            name={`${uid}-${row.id}`}
                            checked={checked}
                            disabled={locked}
                            aria-label={`${row.text}: ${col.label}`}
                            onChange={() =>
                              q.mode === 'single'
                                ? selectSingle(row.id, col.id)
                                : toggleMultiple(row.id, col.id)
                            }
                          />
                        </label>
                      </td>
                    );
                  })}
                </tr>
                {showAnswer && row.rationale && (
                  <tr className="matrix-rationale-row">
                    <td colSpan={q.columns.length + 1}>
                      <small>{row.rationale}</small>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Cloze / Drop-down ---------- */
function ClozeInput({
  q,
  value,
  onChange,
  locked,
  showAnswer,
}: {
  q: ClozeQuestion;
  value: Record<string, string>;
  onChange: (v: Response) => void;
  locked: boolean;
  showAnswer: boolean;
}) {
  const blanksById = Object.fromEntries(q.blanks.map((b) => [b.id, b]));
  const parts = q.template.split(/(\{\{\w+\}\})/g);

  return (
    <div className="cloze-wrap">
      <p className="cloze-sentence">
        {parts.map((part, idx) => {
          const match = part.match(/^\{\{(\w+)\}\}$/);
          if (!match) return <Fragment key={idx}>{part}</Fragment>;
          const blank = blanksById[match[1]];
          if (!blank) return null;
          const selected = value[blank.id] ?? '';
          const isCorrect = selected === blank.correct;
          const stateClass = showAnswer ? (isCorrect ? 'is-correct' : 'is-wrong') : '';
          return (
            <select
              key={blank.id}
              className={`cloze-select ${stateClass}`}
              aria-label={`Drop-down ${blank.id}`}
              value={selected}
              disabled={locked}
              onChange={(e) => onChange({ ...value, [blank.id]: e.target.value })}
            >
              <option value="">Choose…</option>
              {blank.options.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.text}
                </option>
              ))}
            </select>
          );
        })}
      </p>

      {showAnswer && (
        <ul className="cloze-rationales">
          {q.blanks.map((b, i) => {
            const correctOpt = b.options.find((o) => o.id === b.correct);
            return (
              <li key={b.id}>
                <strong>Blank {i + 1}:</strong> {correctOpt?.text}
                {b.rationale ? ` — ${b.rationale}` : ''}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ---------- Highlight ---------- */
function HighlightInput({
  q,
  value,
  onChange,
  locked,
  showAnswer,
}: {
  q: HighlightQuestion;
  value: string[];
  onChange: (v: Response) => void;
  locked: boolean;
  showAnswer: boolean;
}) {
  const toggle = (id: string) => {
    if (locked) return;
    const next = value.includes(id) ? value.filter((x) => x !== id) : [...value, id];
    onChange(next);
  };

  return (
    <div className="highlight-wrap">
      {q.passageTitle && <h3 className="highlight-title">{q.passageTitle}</h3>}
      <p className="helper-note">Click or tap each phrase that requires follow-up to highlight it.</p>
      <div className="highlight-passage">
        {q.segments.map((seg) => {
          const picked = value.includes(seg.id);
          const stateClass = showAnswer
            ? seg.correct && picked
              ? 'hl-correct'
              : seg.correct && !picked
                ? 'hl-missed'
                : !seg.correct && picked
                  ? 'hl-wrong'
                  : ''
            : picked
              ? 'hl-picked'
              : '';

          return (
            <button
              key={seg.id}
              type="button"
              className={`hl-segment ${stateClass}`}
              aria-pressed={picked}
              disabled={locked}
              onClick={() => toggle(seg.id)}
            >
              {seg.text}
            </button>
          );
        })}
      </div>

      {showAnswer && (
        <ul className="cloze-rationales">
          {q.segments.map((seg) => (
            <li key={seg.id}>
              <span className={`badge ${seg.correct ? 'badge-good' : 'badge-neutral'}`}>
                {seg.correct ? 'Follow-up' : 'Expected'}
              </span>{' '}
              <strong>{seg.text}</strong>
              {seg.rationale ? ` — ${seg.rationale}` : ''}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------- Bow-tie ---------- */
function BowtieInput({
  q,
  value,
  onChange,
  locked,
  showAnswer,
}: {
  q: BowtieQuestion;
  value: BowtieResponse;
  onChange: (v: Response) => void;
  locked: boolean;
  showAnswer: boolean;
}) {
  const toggleGroup = (key: keyof BowtieResponse, id: string, limit: number) => {
    if (locked) return;
    const cur = value[key] ?? [];
    if (cur.includes(id)) {
      onChange({ ...value, [key]: cur.filter((x) => x !== id) });
    } else if (limit === 1) {
      onChange({ ...value, [key]: [id] });
    } else if (cur.length < limit) {
      onChange({ ...value, [key]: [...cur, id] });
    }
  };

  const renderColumn = (
    title: string,
    subtitle: string,
    key: keyof BowtieResponse,
    limit: number,
    group: BowtieQuestion['actions']
  ) => {
    const selected = value[key] ?? [];
    return (
      <div className="bowtie-col">
        <div className="bowtie-col-head">
          <h3>{title}</h3>
          <span className="bowtie-count">
            {selected.length}/{limit} selected
          </span>
        </div>
        <p className="bowtie-sub">{subtitle}</p>
        <div className="bowtie-options">
          {group.options.map((opt) => {
            const picked = selected.includes(opt.id);
            const isCorrect = group.correct.includes(opt.id);
            const stateClass = showAnswer
              ? isCorrect && picked
                ? 'is-correct'
                : isCorrect && !picked
                  ? 'is-missed'
                  : !isCorrect && picked
                    ? 'is-wrong'
                    : ''
              : picked
                ? 'is-selected'
                : '';

            return (
              <div key={opt.id} className={`bowtie-item ${stateClass}`}>
                <button
                  type="button"
                  className="bowtie-btn"
                  aria-pressed={picked}
                  disabled={locked || (!picked && limit > 1 && selected.length >= limit)}
                  onClick={() => toggleGroup(key, opt.id, limit)}
                >
                  <span>{opt.text}</span>
                </button>
                {showAnswer && opt.rationale && <small className="bowtie-rat">{opt.rationale}</small>}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="bowtie-grid">
      {renderColumn('Actions to Take', 'Choose 2', 'actions', 2, q.actions)}
      {renderColumn('Potential Condition', 'Choose 1', 'condition', 1, q.condition)}
      {renderColumn('Parameters to Monitor', 'Choose 2', 'parameters', 2, q.parameters)}
    </div>
  );
}

/* ---------- Rationale Box ---------- */
function RationaleBox({ question, response }: { question: Question; response: Response }) {
  const result = scoreQuestion(question, response);
  return (
    <section
      className={`rationale-box ${result.correct ? 'rationale-good' : result.earned > 0 ? 'rationale-partial' : 'rationale-bad'}`}
      aria-live="polite"
    >
      <div className="rationale-head">
        <strong>
          {result.correct
            ? 'Correct'
            : result.earned > 0
              ? 'Partial credit'
              : 'Incorrect'}{' '}
          ({result.earned}/{result.max} {result.max === 1 ? 'pt' : 'pts'})
        </strong>
        <span className="scoring-rule">{SCORING_NOTE[question.type]}</span>
      </div>
      <p className="rationale-main">{question.rationale}</p>
      {question.tip && (
        <p className="rationale-tip">
          <strong>Study tip:</strong> {question.tip}
        </p>
      )}
      {question.references.length > 0 && (
        <div className="rationale-refs">
          <strong>References:</strong>
          <ul>
            {question.references.map((ref) => (
              <li key={ref}>{ref}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
