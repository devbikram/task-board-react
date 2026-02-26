import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Badge } from '../components/UI/Badge';

describe('Badge', () => {
  it('renders the priority text', () => {
    render(<Badge priority="high" />);
    expect(screen.getByText('high')).toBeInTheDocument();
  });

  it('applies the correct styles for high priority', () => {
    const { container } = render(<Badge priority="high" />);
    const badge = container.firstChild as HTMLElement;
    expect(badge.className).toContain('bg-red-100');
  });

  it('applies the correct styles for low priority', () => {
    const { container } = render(<Badge priority="low" />);
    const badge = container.firstChild as HTMLElement;
    expect(badge.className).toContain('bg-green-100');
  });
});
