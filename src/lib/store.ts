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
import type {
  AccountStatus,
  Attempt,
  CaseStudy,
  IpInfo,
  PaymentSubmission,
  PlanId,
  Question,
  QuestionBatch,
  ReviewStatus,
  SecurityAlert,
  ServiceInquiry,
  UserProfile,
} from '../types';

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
      const qQuery = includeAllStatuses ? query(qRef) : query(qRef, where('status', '==', 'published'));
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
      console.warn('Firestore question read fell back to bundled bank:', err);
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

/* ---------- Attempts ---------- */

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

/* ---------- IP / Region Detection ---------- */

export async function fetchClientIpInfo(): Promise<IpInfo> {
  try {
    const res = await fetch('/api/ip-info', { cache: 'no-store' });
    if (res.ok) {
      const data = (await res.json()) as IpInfo;
      if (data?.ip) return data;
    }
  } catch {
    // Local Vite dev server does not run Vercel /api routes; fall through to fallback.
  }
  return {
    ip: '127.0.0.1',
    country: 'LOCAL',
    region: 'DEV',
    city: 'Localhost',
    regionKey: 'LOCAL:DEV',
    regionLabel: 'Localhost (Dev)',
    detectedAt: new Date().toISOString(),
  };
}

/* ---------- Users, Subscriptions & IP Trespass ---------- */

export function isSubscriptionActive(profile: UserProfile | null): boolean {
  if (!profile) return false;
  if (profile.role === 'admin' || profile.role === 'reviewer') return true;
  if (profile.accountStatus !== 'active') return false;
  if (!profile.subscriptionExpiresAt) return false;
  return new Date(profile.subscriptionExpiresAt).getTime() > Date.now();
}

export function daysRemaining(profile: UserProfile | null): number {
  if (!profile?.subscriptionExpiresAt) return 0;
  const diff = new Date(profile.subscriptionExpiresAt).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export async function ensureUserProfile(
  uid: string,
  email: string,
  displayName: string,
  phone = ''
): Promise<UserProfile> {
  const now = new Date().toISOString();
  const fallback: UserProfile = {
    uid,
    email,
    displayName: displayName || email.split('@')[0] || 'Student',
    phone,
    role: 'student',
    accountStatus: 'pending_payment',
    subscriptionPlanId: null,
    subscriptionStartedAt: null,
    subscriptionExpiresAt: null,
    trespassCount: 0,
    warningMessage: '',
    warningAt: null,
    createdAt: now,
    updatedAt: now,
  };

  if (!firebaseEnabled || !db) return fallback;

  const ref = doc(db, 'users', uid);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    const data = snap.data() as Partial<UserProfile>;
    return {
      ...fallback,
      ...data,
      uid,
      accountStatus: data.accountStatus ?? 'pending_payment',
      trespassCount: data.trespassCount ?? 0,
    };
  }

  const ipInfo = await fetchClientIpInfo();
  const newUser: Omit<UserProfile, 'uid'> = {
    email: fallback.email,
    displayName: fallback.displayName,
    phone,
    role: 'student',
    accountStatus: 'pending_payment',
    subscriptionPlanId: null,
    subscriptionStartedAt: null,
    subscriptionExpiresAt: null,
    registeredIp: ipInfo.ip,
    registeredRegion: ipInfo.regionKey,
    registeredRegionLabel: ipInfo.regionLabel,
    lastLoginIp: ipInfo.ip,
    lastLoginRegion: ipInfo.regionKey,
    lastLoginRegionLabel: ipInfo.regionLabel,
    lastLoginAt: now,
    trespassCount: 0,
    warningMessage: '',
    warningAt: null,
    createdAt: now,
    updatedAt: now,
  };

  await setDoc(ref, newUser);
  return { ...newUser, uid };
}

/**
 * Runs on student login: compares current geo-region against registered/last region.
 * If different (and not local dev), creates a `securityAlerts` document for the Admin.
 */
export async function recordLoginAndCheckIp(profile: UserProfile): Promise<{
  ipInfo: IpInfo;
  trespassDetected: boolean;
}> {
  const ipInfo = await fetchClientIpInfo();
  if (!firebaseEnabled || !db || profile.role === 'admin') {
    return { ipInfo, trespassDetected: false };
  }

  const now = new Date().toISOString();
  const prevRegion = profile.registeredRegion || profile.lastLoginRegion || '';
  const prevRegionLabel = profile.registeredRegionLabel || profile.lastLoginRegionLabel || 'Unknown';
  const prevIp = profile.lastLoginIp || profile.registeredIp || 'unknown';

  const isRealRegion =
    ipInfo.regionKey &&
    ipInfo.regionKey !== 'Unknown:Unknown' &&
    ipInfo.regionKey !== 'LOCAL:DEV';
  const prevIsReal = prevRegion && prevRegion !== 'Unknown:Unknown' && prevRegion !== 'LOCAL:DEV';

  const trespassDetected = Boolean(isRealRegion && prevIsReal && ipInfo.regionKey !== prevRegion);

  const userPatch: Record<string, unknown> = {
    lastLoginIp: ipInfo.ip,
    lastLoginRegion: ipInfo.regionKey,
    lastLoginRegionLabel: ipInfo.regionLabel,
    lastLoginAt: now,
    updatedAt: now,
  };

  if (!prevIsReal && isRealRegion) {
    userPatch.registeredIp = ipInfo.ip;
    userPatch.registeredRegion = ipInfo.regionKey;
    userPatch.registeredRegionLabel = ipInfo.regionLabel;
  }

  if (trespassDetected) {
    userPatch.trespassCount = (profile.trespassCount ?? 0) + 1;
    try {
      await addDoc(collection(db, 'securityAlerts'), {
        uid: profile.uid,
        email: profile.email,
        studentName: profile.displayName,
        previousIp: prevIp,
        previousRegion: prevRegion,
        previousRegionLabel: prevRegionLabel,
        newIp: ipInfo.ip,
        newRegion: ipInfo.regionKey,
        newRegionLabel: ipInfo.regionLabel,
        status: 'open',
        createdAt: now,
      });
    } catch (err) {
      console.warn('Could not write securityAlert:', err);
    }
  }

  try {
    await updateDoc(doc(db, 'users', profile.uid), userPatch);
  } catch (err) {
    console.warn('Could not update login IP telemetry:', err);
  }

  return { ipInfo, trespassDetected };
}

/* ---------- Payments ---------- */

export async function submitPaymentProof(
  data: Omit<PaymentSubmission, 'id' | 'status' | 'createdAt'>
): Promise<string> {
  if (!firebaseEnabled || !db) throw new Error('Firebase is not configured.');
  const ref = await addDoc(collection(db, 'payments'), {
    ...data,
    status: 'pending',
    createdAt: new Date().toISOString(),
  });
  return ref.id;
}

export async function loadMyPayments(uid: string): Promise<PaymentSubmission[]> {
  if (!firebaseEnabled || !db) return [];
  const snap = await getDocs(
    query(collection(db, 'payments'), where('uid', '==', uid), orderBy('createdAt', 'desc'))
  );
  return snap.docs.map((d) => ({ ...(d.data() as Omit<PaymentSubmission, 'id'>), id: d.id }));
}

/* ---------- Service Inquiries ---------- */

export async function submitServiceInquiry(
  data: Omit<ServiceInquiry, 'id' | 'status' | 'createdAt'>
): Promise<string> {
  if (!firebaseEnabled || !db) throw new Error('Firebase is not configured.');
  const ref = await addDoc(collection(db, 'inquiries'), {
    ...data,
    status: 'new',
    createdAt: new Date().toISOString(),
  });
  return ref.id;
}

/* ---------- Admin Queries & Actions ---------- */

export async function adminLoadAllUsers(): Promise<UserProfile[]> {
  if (!firebaseEnabled || !db) return [];
  const snap = await getDocs(query(collection(db, 'users'), orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => ({ ...(d.data() as Omit<UserProfile, 'uid'>), uid: d.id }));
}

export async function adminLoadPayments(): Promise<PaymentSubmission[]> {
  if (!firebaseEnabled || !db) return [];
  const snap = await getDocs(query(collection(db, 'payments'), orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => ({ ...(d.data() as Omit<PaymentSubmission, 'id'>), id: d.id }));
}

export async function adminLoadSecurityAlerts(): Promise<SecurityAlert[]> {
  if (!firebaseEnabled || !db) return [];
  const snap = await getDocs(query(collection(db, 'securityAlerts'), orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => ({ ...(d.data() as Omit<SecurityAlert, 'id'>), id: d.id }));
}

export async function adminLoadInquiries(): Promise<ServiceInquiry[]> {
  if (!firebaseEnabled || !db) return [];
  const snap = await getDocs(query(collection(db, 'inquiries'), orderBy('createdAt', 'desc')));
  return snap.docs.map((d) => ({ ...(d.data() as Omit<ServiceInquiry, 'id'>), id: d.id }));
}

export async function adminActivateSubscription(
  uid: string,
  planId: PlanId,
  durationDays: number
): Promise<void> {
  if (!firebaseEnabled || !db) return;
  const now = new Date();
  const expires = new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000);
  await updateDoc(doc(db, 'users', uid), {
    accountStatus: 'active',
    subscriptionPlanId: planId,
    subscriptionStartedAt: now.toISOString(),
    subscriptionExpiresAt: expires.toISOString(),
    updatedAt: now.toISOString(),
  });
}

export async function adminApprovePayment(
  payment: PaymentSubmission,
  reviewerEmail: string
): Promise<void> {
  if (!firebaseEnabled || !db) return;
  const now = new Date().toISOString();
  await adminActivateSubscription(payment.uid, payment.planId, payment.durationDays);
  await updateDoc(doc(db, 'payments', payment.id), {
    status: 'approved',
    reviewedAt: now,
    reviewedBy: reviewerEmail,
  });
}

export async function adminRejectPayment(paymentId: string, reviewerEmail: string): Promise<void> {
  if (!firebaseEnabled || !db) return;
  await updateDoc(doc(db, 'payments', paymentId), {
    status: 'rejected',
    reviewedAt: new Date().toISOString(),
    reviewedBy: reviewerEmail,
  });
}

export async function adminSetAccountStatus(
  uid: string,
  accountStatus: AccountStatus,
  warningMessage?: string
): Promise<void> {
  if (!firebaseEnabled || !db) return;
  const now = new Date().toISOString();
  const patch: Record<string, unknown> = {
    accountStatus,
    updatedAt: now,
  };
  if (warningMessage !== undefined) {
    patch.warningMessage = warningMessage;
    patch.warningAt = warningMessage ? now : null;
  }
  await updateDoc(doc(db, 'users', uid), patch);
}

export async function adminSetUserRole(
  uid: string,
  role: UserProfile['role']
): Promise<void> {
  if (!firebaseEnabled || !db) return;
  const now = new Date().toISOString();
  const patch: Record<string, unknown> = {
    role,
    updatedAt: now,
  };
  if (role === 'admin' || role === 'reviewer') {
    patch.accountStatus = 'active';
  }
  await updateDoc(doc(db, 'users', uid), patch);
}

export async function adminSendWarning(uid: string, message: string): Promise<void> {
  if (!firebaseEnabled || !db) return;
  const now = new Date().toISOString();
  await updateDoc(doc(db, 'users', uid), {
    warningMessage: message,
    warningAt: now,
    updatedAt: now,
  });
}

export async function adminResolveSecurityAlert(
  alertId: string,
  status: SecurityAlert['status'],
  reviewerEmail: string,
  actionNote = ''
): Promise<void> {
  if (!firebaseEnabled || !db) return;
  await updateDoc(doc(db, 'securityAlerts', alertId), {
    status,
    actionNote,
    resolvedAt: new Date().toISOString(),
    resolvedBy: reviewerEmail,
  });
}

export async function adminUpdateInquiryStatus(
  inquiryId: string,
  status: ServiceInquiry['status']
): Promise<void> {
  if (!firebaseEnabled || !db) return;
  await updateDoc(doc(db, 'inquiries', inquiryId), { status });
}
