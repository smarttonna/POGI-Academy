import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, firebaseEnabled } from './firebase';
import type { Attempt, CaseStudy, Question, QuestionBatch, ReviewStatus } from '../types';

const LOCAL_ATTEMPTS_KEY = 'pogi_academy_attempts_v1';
const LOCAL_OVERRIDES_KEY = 'pogi_academy_review_overrides_v1';

const batchModules = import.meta.glob<QuestionBatch>('../../content/questions/*.json', {
  eager: true,
  import: 'default',
});

const bundledBatches: QuestionBatch[] = Object.entries(batchModules)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([, mod]) => mod);

const allBundledCaseStudies: CaseStudy[] = bundledBatches.flatMap((b) => b.caseStudies ?? []);
const allBundledQuestions: Question[] = bundledBatches
  .flatMap((b) => b.questions ?? [])
  .sort((a, b) => a.id.localeCompare(b.id));

type ReviewOverride = {
  status: ReviewStatus;
  reviewNotes?: string;
  reviewedBy?: string;
  reviewedAt?: string;
};

function readLocalOverrides(): Record<string, ReviewOverride> {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_OVERRIDES_KEY) ?? '{}');
  } catch {
    return {};
  }
}

function writeLocalOverrides(overrides: Record<string, ReviewOverride>) {
  localStorage.setItem(LOCAL_OVERRIDES_KEY, JSON.stringify(overrides));
}

export function getBundledCaseStudies(): CaseStudy[] {
  return allBundledCaseStudies;
}

export function getBundledQuestions(includeDrafts = true): Question[] {
  const overrides = readLocalOverrides();
  const list = allBundledQuestions.map((q) => {
    const ov = overrides[q.id];
    return ov ? { ...q, ...ov } : q;
  });
  return includeDrafts ? list : list.filter((q) => q.status === 'published');
}

export async function loadQuestions(options: {
  includeAllStatuses?: boolean;
} = {}): Promise<{ questions: Question[]; caseStudies: CaseStudy[]; source: 'firestore' | 'local' }> {
  const { includeAllStatuses = false } = options;

  if (firebaseEnabled && db) {
    try {
      const qRef = collection(db, 'questions');
      const qQuery = includeAllStatuses
        ? query(qRef)
        : query(qRef, where('status', '==', 'published'), where('access', '==', 'free'));
      const [qSnap, cSnap] = await Promise.all([
        getDocs(qQuery),
        getDocs(collection(db, 'caseStudies')),
      ]);

      if (!qSnap.empty) {
        const questions = qSnap.docs
          .map((d) => ({ ...(d.data() as Question), id: d.id }))
          .sort((a, b) => a.id.localeCompare(b.id));
        const caseStudies = cSnap.docs.map((d) => ({ ...(d.data() as CaseStudy), id: d.id }));
        return { questions, caseStudies, source: 'firestore' };
      }
    } catch (err) {
      console.warn('Firestore read failed, falling back to local question bank:', err);
    }
  }

  return {
    questions: getBundledQuestions(true),
    caseStudies: getBundledCaseStudies(),
    source: 'local',
  };
}

export async function updateQuestionReview(
  questionId: string,
  patch: ReviewOverride
): Promise<void> {
  if (firebaseEnabled && db) {
    try {
      await updateDoc(doc(db, 'questions', questionId), {
        status: patch.status,
        reviewNotes: patch.reviewNotes ?? '',
        reviewedBy: patch.reviewedBy ?? '',
        reviewedAt: patch.reviewedAt ?? new Date().toISOString(),
      });
      return;
    } catch (err) {
      console.warn('Firestore update failed, saving review locally:', err);
    }
  }

  const overrides = readLocalOverrides();
  overrides[questionId] = {
    ...patch,
    reviewedAt: patch.reviewedAt ?? new Date().toISOString(),
  };
  writeLocalOverrides(overrides);
}

export async function saveAttempt(attempt: Omit<Attempt, 'id'>, uid?: string): Promise<Attempt> {
  const localAttempt: Attempt = {
    ...attempt,
    id: `local-${Date.now()}`,
  };

  if (firebaseEnabled && db && uid) {
    try {
      const ref = await addDoc(collection(db, 'attempts'), {
        ...attempt,
        uid,
      });
      return { ...attempt, id: ref.id };
    } catch (err) {
      console.warn('Failed to save attempt to Firestore, saving locally:', err);
    }
  }

  const existing = readLocalAttempts();
  const next = [localAttempt, ...existing].slice(0, 100);
  localStorage.setItem(LOCAL_ATTEMPTS_KEY, JSON.stringify(next));
  return localAttempt;
}

export function readLocalAttempts(): Attempt[] {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_ATTEMPTS_KEY) ?? '[]');
  } catch {
    return [];
  }
}

export async function loadAttempts(uid?: string): Promise<Attempt[]> {
  if (firebaseEnabled && db && uid) {
    try {
      const snap = await getDocs(
        query(collection(db, 'attempts'), where('uid', '==', uid), orderBy('finishedAt', 'desc'))
      );
      return snap.docs.map((d) => ({ ...(d.data() as Omit<Attempt, 'id'>), id: d.id }));
    } catch (err) {
      console.warn('Failed to load attempts from Firestore, using local attempts:', err);
    }
  }
  return readLocalAttempts();
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: 'student' | 'reviewer' | 'admin';
  plan: 'free' | 'premium';
  createdAt: string;
  updatedAt: string;
}

export async function ensureUserProfile(
  uid: string,
  email: string,
  displayName: string
): Promise<UserProfile> {
  const now = new Date().toISOString();
  const fallback: UserProfile = {
    uid,
    email,
    displayName: displayName || email.split('@')[0] || 'Student',
    role: 'student',
    plan: 'free',
    createdAt: now,
    updatedAt: now,
  };

  if (!firebaseEnabled || !db) return fallback;

  const ref = doc(db, 'users', uid);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    return { ...(snap.data() as Omit<UserProfile, 'uid'>), uid };
  }

  await setDoc(ref, {
    email: fallback.email,
    displayName: fallback.displayName,
    role: 'student',
    plan: 'free',
    createdAt: now,
    updatedAt: now,
  });
  return fallback;
}
