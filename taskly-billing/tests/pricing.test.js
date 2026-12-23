import { describe, it, expect } from 'vitest';
import { calculateSubtotal, applyDiscount, calculateTax, priceInvoice } from '../src/services/pricing.js';

const asOf = new Date('2026-11-25T00:00:00Z');

describe('calculateSubtotal', () => {
  it('sums qty × unitPrice across items', () => {
    expect(calculateSubtotal([{ qty: 2, unitPrice: 1499 }, { qty: 1, unitPrice: 499 }])).toBe(3497);
  });
  it('returns 0 for no items', () => {
    expect(calculateSubtotal([])).toBe(0);
  });
});

describe('applyDiscount', () => {
  it('returns the subtotal unchanged when there is no coupon', () => {
    expect(applyDiscount(1500, null, asOf)).toEqual({ amount: 1500, applied: false, reason: 'none' });
  });
  it('applies a valid percentage coupon', () => {
    expect(applyDiscount(5000, { code: 'SAVE20', expiresAt: '2027-01-31' }, asOf)).toEqual({ amount: 4000, applied: true, reason: 'ok' });
  });
  it('ignores unknown coupon codes', () => {
    expect(applyDiscount(1500, { code: 'FREE100', expiresAt: '2027-01-31' }, asOf)).toMatchObject({ amount: 1500, applied: false });
  });
  it('does not apply a coupon well below its minimum spend', () => {
    expect(applyDiscount(500, { code: 'SAVE10', expiresAt: '2027-01-31' }, asOf)).toMatchObject({ amount: 500, applied: false, reason: 'below_minimum' });
  });
  it('returns the subtotal unchanged (applied: false, reason: expired) for an expired coupon', () => {
    expect(applyDiscount(3999, { code: 'SAVE20', expiresAt: '2026-10-31' }, asOf)).toEqual({ amount: 3999, applied: false, reason: 'expired' });
  });
  it('applies a coupon well above its minimum spend', () => {
    expect(applyDiscount(3000, { code: 'SAVE10', expiresAt: '2027-01-31' }, asOf)).toMatchObject({ amount: 2700, applied: true });
  });
});

describe('calculateTax', () => {
  it('charges 18% GST rounded to paise', () => {
    expect(calculateTax(699)).toBe(125.82);
  });
});

describe('priceInvoice', () => {
  it('builds the full breakdown for a discounted invoice', () => {
    const inv = { items: [{ qty: 1, unitPrice: 5000 }], coupon: { code: 'SAVE20', expiresAt: '2027-01-31' } };
    expect(priceInvoice(inv, asOf)).toEqual({ subtotal: 5000, discount: 1000, couponApplied: true, tax: 720, total: 4720 });
  });
  it('builds the full breakdown for an invoice without a coupon', () => {
    const inv = { items: [{ qty: 2, unitPrice: 1499 }], coupon: null };
    expect(priceInvoice(inv, asOf)).toEqual({ subtotal: 2998, discount: 0, couponApplied: false, tax: 539.64, total: 3537.64 });
  });
});
