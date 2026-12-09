import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { auth, firebaseEnabled } from '../lib/firebase';
import {
  ensureUserProfile,
  isSubscriptionActive,
  recordLoginAndCheckIp,
} from '../lib/store';
import type { UserProfile } from '../types';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  demoMode: boolean;
  isAdmin: boolean;
  canReview: boolean;
  hasActiveAccess: boolean;
  refreshProfile: () => Promise<void>;
  signInEmail: (email: string, password: string) => Promise<void>;
  signUpEmail: (name: string, email: string, password: string, phone?: string) => Promise<void>;
  signInGoogle: () => Promise<void>;
  logOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(firebaseEnabled);

  const loadProfile = async (fbUser: User, runIpCheck: boolean) => {
    try {
      const p = await ensureUserProfile(
        fbUser.uid,
        fbUser.email ?? '',
        fbUser.displayName ?? ''
      );
      setProfile(p);
      if (runIpCheck) {
        const res = await recordLoginAndCheckIp(p);
        if (res.trespassDetected) {
          setProfile((prev) =>
            prev
              ? {
                  ...prev,
                  lastLoginIp: res.ipInfo.ip,
                  lastLoginRegion: res.ipInfo.regionKey,
                  lastLoginRegionLabel: res.ipInfo.regionLabel,
                  trespassCount: (prev.trespassCount ?? 0) + 1,
                }
              : prev
          );
        }
      }
    } catch (err) {
      console.warn('Could not load user profile:', err);
      const now = new Date().toISOString();
      setProfile({
        uid: fbUser.uid,
        email: fbUser.email ?? '',
        displayName: fbUser.displayName ?? 'Student',
        role: 'student',
        accountStatus: 'pending_payment',
        subscriptionPlanId: null,
        subscriptionStartedAt: null,
        subscriptionExpiresAt: null,
        trespassCount: 0,
        createdAt: now,
        updatedAt: now,
      });
    }
  };

  useEffect(() => {
    if (!firebaseEnabled || !auth) {
      setLoading(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const checkKey = `pogi_ip_checked_${nextUser.uid}`;
        const alreadyChecked = sessionStorage.getItem(checkKey) === '1';
        await loadProfile(nextUser, !alreadyChecked);
        sessionStorage.setItem(checkKey, '1');
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const refreshProfile = async () => {
    if (user) await loadProfile(user, false);
  };

  const signInEmail = async (email: string, password: string) => {
    if (!auth) throw new Error('Firebase Auth is not configured.');
    const cred = await signInWithEmailAndPassword(auth, email, password);
    sessionStorage.removeItem(`pogi_ip_checked_${cred.user.uid}`);
  };

  const signUpEmail = async (name: string, email: string, password: string, phone = '') => {
    if (!auth) throw new Error('Firebase Auth is not configured.');
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (name.trim()) {
      await updateProfile(cred.user, { displayName: name.trim() });
    }
    const p = await ensureUserProfile(cred.user.uid, email, name.trim(), phone.trim());
    setProfile(p);
    sessionStorage.setItem(`pogi_ip_checked_${cred.user.uid}`, '1');
  };

  const signInGoogle = async () => {
    if (!auth) throw new Error('Firebase Auth is not configured.');
    const provider = new GoogleAuthProvider();
    const cred = await signInWithPopup(auth, provider);
    sessionStorage.removeItem(`pogi_ip_checked_${cred.user.uid}`);
  };

  const logOut = async () => {
    if (!auth) return;
    if (user) sessionStorage.removeItem(`pogi_ip_checked_${user.uid}`);
    await signOut(auth);
  };

  const isAdmin = firebaseEnabled ? profile?.role === 'admin' : false;
  const canReview = firebaseEnabled
    ? profile?.role === 'admin' || profile?.role === 'reviewer'
    : false;
  const hasActiveAccess = firebaseEnabled ? isSubscriptionActive(profile) : false;

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        demoMode: !firebaseEnabled,
        isAdmin,
        canReview,
        hasActiveAccess,
        refreshProfile,
        signInEmail,
        signUpEmail,
        signInGoogle,
        logOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
