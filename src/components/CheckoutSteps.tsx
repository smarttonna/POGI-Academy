const STEPS = ['Log in', 'Choose plan', 'Pay & activate'];

/** current: 1 = Log in, 2 = Choose plan, 3 = Pay */
export function CheckoutSteps({ current }: { current: 1 | 2 | 3 }) {
  return (
    <ol className="checkout-steps" aria-label="Subscription progress">
      {STEPS.map((label, idx) => {
        const n = idx + 1;
        const state = n < current ? 'done' : n === current ? 'current' : 'todo';
        return (
          <li
            key={label}
            className={`checkout-step ${state}`}
            aria-current={state === 'current' ? 'step' : undefined}
          >
            <span className="checkout-step-dot">{state === 'done' ? '✓' : n}</span>
            <span className="checkout-step-label">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
