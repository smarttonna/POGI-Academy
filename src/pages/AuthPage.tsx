import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckoutSteps } from '../components/CheckoutSteps';
import { useAuth } from '../contexts/AuthContext';
import { safeNext } from '../lib/planFlow';

export function AuthPage() {
  const { user, demoMode, signInEmail, signUpEmail, signInGoogle } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  const fromPlanFlow = Boolean(next && next.startsWith('/plans'));

  const [tab, setTab] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Already logged in? Skip straight to where they were going.
  useEffect(() => {
    if (user) navigate(next ?? '/account', { replace: true });
  }, [user, next, navigate]);

  if (demoMode) {
    return (
      <div className="container narrow">
        <div className="card stack-sm">
          <h1>Firebase Not Configured</h1>
          <p>
            Add your <code>VITE_FIREBASE_*</code> environment variables in Vercel (or{' '}
            <code>.env.local</code>) to enable Student & Admin login.
          </p>
        </div>
      </div>
    );
  }

  const afterAuth = () => navigate(next ?? (tab === 'signup' ? '/plans' : '/account'), { replace: true });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (tab === 'signup') {
        await signUpEmail(name, email, password, phone);
      } else {
        await signInEmail(email, password);
      }
      afterAuth();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setBusy(true);
    try {
      await signInGoogle();
      afterAuth();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container narrow checkout-page stack-lg">
      {fromPlanFlow && <CheckoutSteps current={1} />}

      <div className="card auth-card stack-md">
        <div className="tabs" role="tablist" aria-label="Account mode">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'signin'}
            className={`tab-btn ${tab === 'signin' ? 'active' : ''}`}
            onClick={() => {
              setTab('signin');
              setError('');
            }}
          >
            Log in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'signup'}
            className={`tab-btn ${tab === 'signup' ? 'active' : ''}`}
            onClick={() => {
              setTab('signup');
              setError('');
            }}
          >
            Create account
          </button>
        </div>

        <div>
          <h1 className="auth-title serif-heading">
            {tab === 'signin' ? 'Welcome back' : 'Create your student account'}
          </h1>
          <p className="muted small" style={{ marginTop: '0.25rem' }}>
            {fromPlanFlow
              ? tab === 'signin'
                ? 'Log in to choose your plan and pay.'
                : 'Create your account, then choose your plan and pay.'
              : tab === 'signin'
                ? 'Students and Admins log in here. Logins are protected by IP/region security monitoring.'
                : 'Register first, then choose a paid 30–180 day plan to unlock the NCLEX-RN Question Bank.'}
          </p>
        </div>

        {error && (
          <div className="alert-error" role="alert">
            {error}
          </div>
        )}

        <form className="stack-sm" onSubmit={handleSubmit}>
          {tab === 'signup' && (
            <>
              <div className="field">
                <label htmlFor="full-name">Full name</label>
                <input
                  id="full-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="phone">Phone / WhatsApp number</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+234…"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </>
          )}

          <div className="field">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="field">
            <div className="field-label-row">
              <label htmlFor="password">Password</label>
              <button
                type="button"
                className="btn-link"
                aria-pressed={showPassword}
                onClick={() => setShowPassword((s) => !s)}
              >
                {showPassword ? 'Hide password' : 'Show password'}
              </button>
            </div>
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={tab === 'signup' ? 'new-password' : 'current-password'}
              minLength={6}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-pill btn-lg" disabled={busy}>
            {busy
              ? 'Please wait…'
              : tab === 'signin'
                ? fromPlanFlow
                  ? 'Log in & choose plan'
                  : 'Log in'
                : fromPlanFlow
                  ? 'Create account & choose plan'
                  : 'Create account'}
          </button>
        </form>

        <div className="divider">
          <span>or</span>
        </div>

        <button type="button" className="btn btn-secondary btn-pill btn-lg" disabled={busy} onClick={handleGoogle}>
          Continue with Google
        </button>
      </div>
    </div>
  );
}
