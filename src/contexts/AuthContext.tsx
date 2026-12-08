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
import { ensureUserProfile, type UserProfile } from '../lib/store';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  demoMode: boolean;
  demoRole: 'student' | 'reviewer';
  setDemoRole: (role: 'student' | 'reviewer') => void;
  canReview: boolean;
  signInEmail: (email: string, password: string) => Promise<void>;
  signUpEmail: (name: string, email: string, password: string) => Promise<void>;
  signInGoogle: () => Promise<void>;
  logOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const DEMO_ROLE_KEY = 'pogi_academy_demo_role';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(firebaseEnabled);
  const [demoRole, setDemoRoleState] = useState<'student' | 'reviewer'>(() => {
    const saved = localStorage.getItem(DEMO_ROLE_KEY);
    return saved === 'reviewer' ? 'reviewer' : 'student';
  });

  const setDemoRole = (role: 'student' | 'reviewer') => {
    localStorage.setItem(DEMO_ROLE_KEY, role);
    setDemoRoleState(role);
  };

  useEffect(() => {
    if (!firebaseEnabled || !auth) {
      setLoading(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          const p = await ensureUserProfile(
            nextUser.uid,
            nextUser.email ?? '',
            nextUser.displayName ?? ''
          );
          setProfile(p);
        } catch (err) {
          console.warn('Could not load user profile:', err);
          setProfile({
            uid: nextUser.uid,
            email: nextUser.email ?? '',
            displayName: nextUser.displayName ?? 'Student',
            role: 'student',
            plan: 'free',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const signInEmail = async (email: string, password: string) => {
    if (!auth) throw new Error('Firebase Auth is not configured.');
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signUpEmail = async (name: string, email: string, password: string) => {
    if (!auth) throw new Error('Firebase Auth is not configured.');
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (name.trim()) {
      await updateProfile(cred.user, { displayName: name.trim() });
    }
    const p = await ensureUserProfile(cred.user.uid, email, name.trim());
    setProfile(p);
  };

  const signInGoogle = async () => {
    if (!auth) throw new Error('Firebase Auth is not configured.');
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const logOut = async () => {
    if (!auth) return;
    await signOut(auth);
  };

  const canReview = firebaseEnabled
    ? profile?.role === 'reviewer' || profile?.role === 'admin'
    : demoRole === 'reviewer';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        demoMode: !firebaseEnabled,
        demoRole,
        setDemoRole,
        canReview,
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
