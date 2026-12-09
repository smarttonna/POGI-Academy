import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import type { PlanId } from '../types';

/** Only allow safe in-app redirects like "/plans?plan=60d". */
export function safeNext(value: string | null | undefined): string | null {
  if (!value) return null;
  if (!value.startsWith('/') || value.startsWith('//')) return null;
  return value;
}

/**
 * One entry point for every "Subscribe / Choose plan" button on the site.
 *  - Not logged in  → Login page, then straight to "Choose your plan"
 *  - Logged in      → straight to the payment page for that plan
 */
export function useStartPlan() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (planId?: PlanId) => {
    if (user) {
      navigate(planId ? `/checkout/${planId}` : '/plans');
      return;
    }
    const next = planId ? `/plans?plan=${planId}` : '/plans';
    navigate(`/auth?next=${encodeURIComponent(next)}`);
  };
}
