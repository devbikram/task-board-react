import { useState } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ErrorBoundary } from '../components/UI/ErrorBoundary';

// Suppress React's noisy error logging during expected boundary catches
const originalError = console.error;
beforeEach(() => {
  console.error = vi.fn();
});
afterEach(() => {
  console.error = originalError;
});

// Component that throws on demand
function Thrower({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) throw new Error('Boom!');
  return <div>Normal content</div>;
}

describe('ErrorBoundary', () => {
  it('renders children when there is no error', () => {
    render(
      <ErrorBoundary>
        <Thrower shouldThrow={false} />
      </ErrorBoundary>,
    );
    expect(screen.getByText('Normal content')).toBeDefined();
  });

  it('renders default fallback UI on error', () => {
    render(
      <ErrorBoundary>
        <Thrower shouldThrow={true} />
      </ErrorBoundary>,
    );
    expect(screen.getByText('Something went wrong')).toBeDefined();
    expect(screen.getByText('Boom!')).toBeDefined();
    expect(screen.getByRole('button', { name: /try again/i })).toBeDefined();
  });

  it('calls onReset and recovers when Try again is clicked', () => {
    const onReset = vi.fn();

    // Use React state so that the onReset callback triggers a parent re-render
    // batched with the ErrorBoundary state clear — both updates happen in a
    // single commit and children get fresh shouldThrow=false props.
    function Wrapper() {
      const [shouldThrow, setShouldThrow] = useState(true);
      return (
        <ErrorBoundary onReset={() => { setShouldThrow(false); onReset(); }}>
          <Thrower shouldThrow={shouldThrow} />
        </ErrorBoundary>
      );
    }

    render(<Wrapper />);
    expect(screen.getByText('Something went wrong')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(onReset).toHaveBeenCalledOnce();

    // After reset, both Wrapper (shouldThrow=false) and ErrorBoundary (hasError=false)
    // re-render in the same React batch, so children render successfully.
    expect(screen.getByText('Normal content')).toBeDefined();
  });

  it('renders custom fallback when provided', () => {
    render(
      <ErrorBoundary fallback={(err, reset) => (
        <div>
          <span>Custom: {err.message}</span>
          <button onClick={reset}>Reset</button>
        </div>
      )}>
        <Thrower shouldThrow={true} />
      </ErrorBoundary>,
    );
    expect(screen.getByText('Custom: Boom!')).toBeDefined();
  });
});
