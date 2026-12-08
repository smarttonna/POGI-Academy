#!/usr/bin/env node
/**
 * Validates every question batch in content/questions/*.json.
 * Run: npm run validate:content   (also runs automatically before `npm run build`)
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'content', 'questions');

const CLIENT_NEEDS = [
  'management-of-care', 'safety-infection-control', 'health-promotion', 'psychosocial-integrity',
  'basic-care-comfort', 'pharmacological-therapies', 'reduction-of-risk', 'physiological-adaptation',
];
const NCJMM = ['recognize-cues', 'analyze-cues', 'prioritize-hypotheses', 'generate-solutions', 'take-action', 'evaluate-outcomes'];
const TYPES = ['mcq', 'sata', 'ordered', 'matrix', 'cloze', 'highlight', 'bowtie'];
const STATUSES = ['draft', 'reviewed', 'published', 'rejected'];

const errors = [];
const seen = new Set();
let total = 0;

const ids = (arr) => (arr ?? []).map((o) => o.id);
const uniq = (arr) => new Set(arr).size === arr.length;

for (const file of readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
  let batch;
  try {
    batch = JSON.parse(readFileSync(join(dir, file), 'utf8'));
  } catch (e) {
    errors.push(`${file}: invalid JSON – ${e.message}`);
    continue;
  }
  const caseIds = new Set((batch.caseStudies ?? []).map((c) => c.id));

  for (const q of batch.questions ?? []) {
    total++;
    const err = (msg) => errors.push(`${file} › ${q.id ?? '(no id)'}: ${msg}`);

    if (!/^RN-\d{4,}$/.test(q.id ?? '')) err('id must look like RN-0001');
    if (seen.has(q.id)) err('duplicate id');
    seen.add(q.id);
    if (!TYPES.includes(q.type)) err(`unknown type "${q.type}"`);
    if (!CLIENT_NEEDS.includes(q.clientNeed)) err(`unknown clientNeed "${q.clientNeed}"`);
    if (q.ncjmmStep && !NCJMM.includes(q.ncjmmStep)) err(`unknown ncjmmStep "${q.ncjmmStep}"`);
    if (!STATUSES.includes(q.status)) err(`unknown status "${q.status}"`);
    if (!['free', 'premium'].includes(q.access)) err('access must be free or premium');
    if (![1, 2, 3, 4, 5].includes(q.difficulty)) err('difficulty must be 1–5');
    if (!q.stem?.trim()) err('missing stem');
    if (!q.rationale?.trim()) err('missing rationale');
    if (!Array.isArray(q.references) || q.references.length === 0) err('at least one reference required');
    if (q.caseStudyId && !caseIds.has(q.caseStudyId)) err(`caseStudyId ${q.caseStudyId} not defined in batch`);

    switch (q.type) {
      case 'mcq': {
        const o = ids(q.options);
        if (o.length < 3 || !uniq(o)) err('mcq needs ≥3 options with unique ids');
        if (!o.includes(q.correct)) err('correct answer id not in options');
        q.options.forEach((op) => !op.rationale && err(`option ${op.id} missing rationale`));
        break;
      }
      case 'sata': {
        const o = ids(q.options);
        if (o.length < 5 || !uniq(o)) err('sata needs ≥5 options with unique ids');
        if (!Array.isArray(q.correct) || q.correct.length < 1) err('sata needs ≥1 correct answer');
        q.correct?.forEach((c) => !o.includes(c) && err(`correct id ${c} not in options`));
        q.options.forEach((op) => !op.rationale && err(`option ${op.id} missing rationale`));
        break;
      }
      case 'ordered': {
        const o = ids(q.items);
        if (o.length < 3 || !uniq(o)) err('ordered needs ≥3 items with unique ids');
        if ([...(q.correctOrder ?? [])].sort().join() !== [...o].sort().join()) err('correctOrder must list every item exactly once');
        break;
      }
      case 'matrix': {
        const cols = ids(q.columns);
        if (!['single', 'multiple'].includes(q.mode)) err('matrix mode must be single or multiple');
        if (cols.length < 2) err('matrix needs ≥2 columns');
        for (const r of q.rows ?? []) {
          const cs = Array.isArray(r.correct) ? r.correct : [r.correct];
          if (q.mode === 'single' && Array.isArray(r.correct)) err(`row ${r.id}: single mode needs one correct column`);
          cs.forEach((c) => !cols.includes(c) && err(`row ${r.id}: column ${c} not defined`));
          if (!r.rationale) err(`row ${r.id} missing rationale`);
        }
        break;
      }
      case 'cloze': {
        for (const b of q.blanks ?? []) {
          if (!q.template?.includes(`{{${b.id}}}`)) err(`template missing placeholder {{${b.id}}}`);
          if (!ids(b.options).includes(b.correct)) err(`blank ${b.id}: correct id not in options`);
        }
        const placeholders = [...(q.template ?? '').matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]);
        placeholders.forEach((p) => !ids(q.blanks).includes(p) && err(`placeholder {{${p}}} has no blank`));
        break;
      }
      case 'highlight': {
        if (!q.segments?.length) err('highlight needs segments');
        if (!q.segments?.some((s) => s.correct)) err('highlight needs ≥1 correct segment');
        if (!uniq(ids(q.segments))) err('segment ids must be unique');
        break;
      }
      case 'bowtie': {
        const check = (name, n) => {
          const g = q[name];
          if (!g) return err(`bowtie missing ${name}`);
          if (g.correct?.length !== n) err(`bowtie ${name} needs exactly ${n} correct`);
          g.correct?.forEach((c) => !ids(g.options).includes(c) && err(`bowtie ${name}: ${c} not in options`));
        };
        check('condition', 1);
        check('actions', 2);
        check('parameters', 2);
        break;
      }
    }
  }
}

if (errors.length) {
  console.error(`✗ Content validation failed (${errors.length} problem${errors.length > 1 ? 's' : ''}):`);
  errors.forEach((e) => console.error('  - ' + e));
  process.exit(1);
}
console.log(`✓ ${total} questions validated`);
