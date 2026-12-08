import type { ClientNeed, ItemType, NcjmmStep, ReviewStatus } from '../types';

export const CLIENT_NEEDS: { id: ClientNeed; label: string; group: string; weight: string }[] = [
  { id: 'management-of-care', label: 'Management of Care', group: 'Safe & Effective Care Environment', weight: '15–21%' },
  { id: 'safety-infection-control', label: 'Safety & Infection Control', group: 'Safe & Effective Care Environment', weight: '10–16%' },
  { id: 'health-promotion', label: 'Health Promotion & Maintenance', group: 'Health Promotion & Maintenance', weight: '6–12%' },
  { id: 'psychosocial-integrity', label: 'Psychosocial Integrity', group: 'Psychosocial Integrity', weight: '6–12%' },
  { id: 'basic-care-comfort', label: 'Basic Care & Comfort', group: 'Physiological Integrity', weight: '6–12%' },
  { id: 'pharmacological-therapies', label: 'Pharmacological & Parenteral Therapies', group: 'Physiological Integrity', weight: '13–19%' },
  { id: 'reduction-of-risk', label: 'Reduction of Risk Potential', group: 'Physiological Integrity', weight: '9–15%' },
  { id: 'physiological-adaptation', label: 'Physiological Adaptation', group: 'Physiological Integrity', weight: '11–17%' },
];

export const clientNeedLabel = (id: ClientNeed) => CLIENT_NEEDS.find((c) => c.id === id)?.label ?? id;

export const ITEM_TYPES: { id: ItemType; label: string; short: string }[] = [
  { id: 'mcq', label: 'Multiple choice', short: 'MC' },
  { id: 'sata', label: 'Select all that apply', short: 'SATA' },
  { id: 'ordered', label: 'Ordered response', short: 'Order' },
  { id: 'matrix', label: 'Matrix / grid', short: 'Matrix' },
  { id: 'cloze', label: 'Drop-down (cloze)', short: 'Drop-down' },
  { id: 'highlight', label: 'Highlight', short: 'Highlight' },
  { id: 'bowtie', label: 'Bow-tie', short: 'Bow-tie' },
];

export const itemTypeLabel = (id: ItemType) => ITEM_TYPES.find((t) => t.id === id)?.label ?? id;

export const NCJMM_STEPS: { id: NcjmmStep; label: string }[] = [
  { id: 'recognize-cues', label: 'Recognize cues' },
  { id: 'analyze-cues', label: 'Analyze cues' },
  { id: 'prioritize-hypotheses', label: 'Prioritize hypotheses' },
  { id: 'generate-solutions', label: 'Generate solutions' },
  { id: 'take-action', label: 'Take action' },
  { id: 'evaluate-outcomes', label: 'Evaluate outcomes' },
];

export const ncjmmLabel = (id?: NcjmmStep) => NCJMM_STEPS.find((s) => s.id === id)?.label ?? '';

export const STATUS_LABEL: Record<ReviewStatus, string> = {
  draft: 'Draft – awaiting RN review',
  reviewed: 'Reviewed',
  published: 'Published',
  rejected: 'Rejected',
};

export const SCORING_NOTE: Record<ItemType, string> = {
  mcq: '0/1 scoring',
  sata: '+/− scoring: +1 for each correct choice, −1 for each incorrect choice (minimum 0)',
  ordered: '0/1 scoring: the whole order must be correct',
  matrix: '0/1 scoring per row',
  cloze: '0/1 scoring per drop-down',
  highlight: '+/− scoring: +1 for each correct highlight, −1 for each incorrect highlight (minimum 0)',
  bowtie: '0/1 scoring per box (5 points total)',
};
