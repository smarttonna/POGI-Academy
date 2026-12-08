import type { BowtieResponse, Question, Response, ScoreResult } from '../types';

const plusMinus = (selected: string[], correct: string[]) => {
  let s = 0;
  for (const id of selected) s += correct.includes(id) ? 1 : -1;
  return Math.max(0, s);
};

/** Scores a response using NCSBN-style partial credit rules. */
export function scoreQuestion(q: Question, r: Response): ScoreResult {
  let earned = 0;
  let max = 1;

  switch (q.type) {
    case 'mcq':
      earned = r === q.correct ? 1 : 0;
      break;
    case 'sata': {
      max = q.correct.length;
      earned = plusMinus(Array.isArray(r) ? (r as string[]) : [], q.correct);
      break;
    }
    case 'ordered': {
      const order = Array.isArray(r) ? (r as string[]) : [];
      earned = order.join('|') === q.correctOrder.join('|') ? 1 : 0;
      break;
    }
    case 'matrix': {
      const map = (r && typeof r === 'object' && !Array.isArray(r) ? r : {}) as Record<string, string | string[]>;
      if (q.mode === 'single') {
        max = q.rows.length;
        earned = q.rows.filter((row) => map[row.id] === row.correct).length;
      } else {
        max = q.rows.reduce((n, row) => n + (Array.isArray(row.correct) ? row.correct.length : 1), 0);
        earned = q.rows.reduce((n, row) => {
          const sel = Array.isArray(map[row.id]) ? (map[row.id] as string[]) : [];
          const cor = Array.isArray(row.correct) ? row.correct : [row.correct];
          return n + plusMinus(sel, cor);
        }, 0);
      }
      break;
    }
    case 'cloze': {
      const map = (r && typeof r === 'object' && !Array.isArray(r) ? r : {}) as Record<string, string>;
      max = q.blanks.length;
      earned = q.blanks.filter((b) => map[b.id] === b.correct).length;
      break;
    }
    case 'highlight': {
      const correct = q.segments.filter((s) => s.correct).map((s) => s.id);
      max = correct.length;
      earned = plusMinus(Array.isArray(r) ? (r as string[]) : [], correct);
      break;
    }
    case 'bowtie': {
      const b = (r ?? { condition: [], actions: [], parameters: [] }) as BowtieResponse;
      max = 5;
      earned =
        (b.condition ?? []).filter((id) => q.condition.correct.includes(id)).length +
        (b.actions ?? []).filter((id) => q.actions.correct.includes(id)).length +
        (b.parameters ?? []).filter((id) => q.parameters.correct.includes(id)).length;
      break;
    }
  }

  return { earned, max, correct: earned === max };
}

/** Whether the student has given enough of an answer to submit. */
export function isAnswered(q: Question, r: Response): boolean {
  if (r == null) return false;
  switch (q.type) {
    case 'mcq':
      return typeof r === 'string' && r.length > 0;
    case 'sata':
    case 'highlight':
      return Array.isArray(r) && r.length > 0;
    case 'ordered':
      return Array.isArray(r) && r.length === q.items.length;
    case 'matrix': {
      const map = r as Record<string, string | string[]>;
      return q.rows.every((row) => (Array.isArray(map[row.id]) ? (map[row.id] as string[]).length > 0 : !!map[row.id]));
    }
    case 'cloze': {
      const map = r as Record<string, string>;
      return q.blanks.every((b) => !!map[b.id]);
    }
    case 'bowtie': {
      const b = r as BowtieResponse;
      return b.condition?.length === 1 && b.actions?.length === 2 && b.parameters?.length === 2;
    }
  }
}

/** Initial (empty) response for a question. Ordered items start shuffled. */
export function initialResponse(q: Question): Response {
  switch (q.type) {
    case 'mcq':
      return null;
    case 'sata':
    case 'highlight':
      return [];
    case 'ordered': {
      // Deterministic shuffle that never equals the correct order.
      const ids = q.items.map((i) => i.id);
      const shuffled = [...ids.slice(1), ids[0]];
      return shuffled.join('|') === q.correctOrder.join('|') ? [...ids].reverse() : shuffled;
    }
    case 'matrix':
    case 'cloze':
      return {};
    case 'bowtie':
      return { condition: [], actions: [], parameters: [] };
  }
}
