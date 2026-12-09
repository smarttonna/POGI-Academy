/**
 * POGI Academy question format.
 * Source of truth lives in /content/questions/*.json (Git). The same shape is stored
 * in Firestore now and maps 1:1 to MySQL tables later (see docs/DATA_MODEL.md).
 */

export type ClientNeed =
  | 'management-of-care'
  | 'safety-infection-control'
  | 'health-promotion'
  | 'psychosocial-integrity'
  | 'basic-care-comfort'
  | 'pharmacological-therapies'
  | 'reduction-of-risk'
  | 'physiological-adaptation';

export type NcjmmStep =
  | 'recognize-cues'
  | 'analyze-cues'
  | 'prioritize-hypotheses'
  | 'generate-solutions'
  | 'take-action'
  | 'evaluate-outcomes';

export type ItemType = 'mcq' | 'sata' | 'ordered' | 'matrix' | 'cloze' | 'highlight' | 'bowtie';

export type ReviewStatus = 'draft' | 'reviewed' | 'published' | 'rejected';

export interface Option {
  id: string;
  text: string;
  rationale?: string;
}

export type ExhibitTab =
  | { title: string; kind: 'notes'; entries: { time?: string; text: string }[] }
  | { title: string; kind: 'table'; columns: string[]; rows: string[][] };

export interface Exhibit {
  tabs: ExhibitTab[];
}

interface BaseQuestion {
  id: string;
  version: number;
  status: ReviewStatus;
  access: 'free' | 'premium';
  type: ItemType;
  /** Optional display label, e.g. "Trend" for trend items rendered as SATA. */
  label?: string;
  caseStudyId?: string;
  caseStep?: number;
  clientNeed: ClientNeed;
  ncjmmStep?: NcjmmStep;
  topic: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  exhibit?: Exhibit;
  stem: string;
  /** Overall explanation shown after answering. */
  rationale: string;
  tip?: string;
  references: string[];
  reviewNotes?: string;
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface McqQuestion extends BaseQuestion {
  type: 'mcq';
  options: Option[];
  correct: string;
}

export interface SataQuestion extends BaseQuestion {
  type: 'sata';
  options: Option[];
  correct: string[];
}

export interface OrderedQuestion extends BaseQuestion {
  type: 'ordered';
  items: Option[];
  correctOrder: string[];
}

export interface MatrixRow {
  id: string;
  text: string;
  correct: string | string[];
  rationale?: string;
}

export interface MatrixQuestion extends BaseQuestion {
  type: 'matrix';
  mode: 'single' | 'multiple';
  columns: { id: string; label: string }[];
  rows: MatrixRow[];
}

export interface ClozeBlank {
  id: string;
  options: Option[];
  correct: string;
  rationale?: string;
}

export interface ClozeQuestion extends BaseQuestion {
  type: 'cloze';
  /** Text containing placeholders like {{b1}} for each blank id. */
  template: string;
  blanks: ClozeBlank[];
}

export interface HighlightSegment {
  id: string;
  text: string;
  correct: boolean;
  rationale?: string;
}

export interface HighlightQuestion extends BaseQuestion {
  type: 'highlight';
  passageTitle?: string;
  segments: HighlightSegment[];
}

export interface BowtieGroup {
  options: Option[];
  correct: string[];
}

export interface BowtieQuestion extends BaseQuestion {
  type: 'bowtie';
  condition: BowtieGroup; // choose 1
  actions: BowtieGroup; // choose 2
  parameters: BowtieGroup; // choose 2
}

export type Question =
  | McqQuestion
  | SataQuestion
  | OrderedQuestion
  | MatrixQuestion
  | ClozeQuestion
  | HighlightQuestion
  | BowtieQuestion;

export interface CaseStudy {
  id: string;
  title: string;
  intro: string;
}

export interface QuestionBatch {
  batch: string;
  createdAt: string;
  caseStudies: CaseStudy[];
  questions: Question[];
}

/* ---------- Responses ---------- */

export interface BowtieResponse {
  condition: string[];
  actions: string[];
  parameters: string[];
}

export type Response =
  | string // mcq
  | string[] // sata, ordered, highlight
  | Record<string, string | string[]> // matrix, cloze
  | BowtieResponse
  | null;

export interface ScoreResult {
  earned: number;
  max: number;
  correct: boolean;
}

/* ---------- Attempts ---------- */

export interface AttemptItem {
  questionId: string;
  type: ItemType;
  clientNeed: ClientNeed;
  ncjmmStep?: NcjmmStep;
  response: Response;
  earned: number;
  max: number;
  correct: boolean;
}

export interface Attempt {
  id: string;
  mode: 'practice' | 'exam';
  startedAt: string;
  finishedAt: string;
  durationSec: number;
  items: AttemptItem[];
  earned: number;
  max: number;
}

/* ---------- Accounts, Subscriptions, Payments & IP Trespass ---------- */

export type UserRole = 'student' | 'reviewer' | 'admin';
export type AccountStatus = 'pending_payment' | 'active' | 'on_hold' | 'blocked';
export type PlanId = '30d' | '60d' | '90d' | '180d';

export interface IpInfo {
  ip: string;
  country: string;
  region: string;
  city: string;
  regionKey: string;
  regionLabel: string;
  detectedAt: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  role: UserRole;
  accountStatus: AccountStatus;
  subscriptionPlanId: PlanId | null;
  subscriptionStartedAt: string | null;
  subscriptionExpiresAt: string | null;
  registeredIp?: string;
  registeredRegion?: string;
  registeredRegionLabel?: string;
  lastLoginIp?: string;
  lastLoginRegion?: string;
  lastLoginRegionLabel?: string;
  lastLoginAt?: string;
  trespassCount: number;
  warningMessage?: string;
  warningAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentSubmission {
  id: string;
  uid: string;
  email: string;
  studentName: string;
  planId: PlanId;
  planName: string;
  durationDays: number;
  currency: 'NGN' | 'USD' | 'GBP';
  amount: number;
  bankUsed: string;
  reference: string;
  notes?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface SecurityAlert {
  id: string;
  uid: string;
  email: string;
  studentName: string;
  previousIp: string;
  previousRegion: string;
  previousRegionLabel: string;
  newIp: string;
  newRegion: string;
  newRegionLabel: string;
  status: 'open' | 'warned' | 'held' | 'blocked' | 'dismissed';
  actionNote?: string;
  createdAt: string;
  resolvedAt?: string;
  resolvedBy?: string;
}

export interface ServiceInquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  serviceId: string;
  serviceTitle: string;
  message: string;
  status: 'new' | 'contacted' | 'resolved';
  createdAt: string;
}
