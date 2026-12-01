import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Calendar } from './calendar';

describe('Calendar', () => {
  it('reports a picked day as an ISO date', () => {
    const onValueChange = vi.fn();
    render(<Calendar value="2024-01-15" onValueChange={onValueChange} defaultMonth="2024-01" />);

    fireEvent.click(screen.getByRole('gridcell', { name: /January 20, 2024/ }));

    expect(onValueChange).toHaveBeenCalledWith('2024-01-20');
  });

  it('renders the selected month and short numeric day labels', () => {
    render(<Calendar value="2024-01-15" onValueChange={() => {}} />);

    expect(screen.getByRole('heading', { name: 'January 2024' })).toBeTruthy();
    expect(screen.getByRole('gridcell', { name: /January 20, 2024/ }).textContent).toBe('20');
  });

  it('jumps to a month picked from the month select', () => {
    render(<Calendar onValueChange={() => {}} defaultMonth="2024-01" />);

    fireEvent.change(screen.getByRole('combobox', { name: 'Month' }), { target: { value: '3' } });

    expect(screen.getByRole('heading', { name: 'March 2024' })).toBeTruthy();
  });
});
