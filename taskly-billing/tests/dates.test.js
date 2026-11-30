import { describe, it, expect } from 'vitest';
import { addMonths, dueDate } from '../src/services/dates.js';

describe('addMonths', () => {
  it('adds one month mid-month', () => {
    expect(addMonths('2026-11-15', 1)).toBe('2026-12-15');
  });
  it('rolls over the year', () => {
    expect(addMonths('2026-12-10', 1)).toBe('2027-01-10');
  });
});

describe('dueDate', () => {
  it('is one month after the issue date', () => {
    expect(dueDate('2026-11-05')).toBe('2026-12-05');
  });
});
