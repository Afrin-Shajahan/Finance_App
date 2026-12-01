import { COUPONS } from './coupons.js';

export const GST_RATE = 0.18;

export const round2 = (n) => Math.round(n * 100) / 100;

/** Sum of qty × unitPrice for all line items. */
export function calculateSubtotal(items) {
  return round2(items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0));
}

/**
 * Applies a coupon to a subtotal.
 * Always returns { amount, applied, reason } where amount is the subtotal after discount.
 * - no coupon / unknown code / below minimum spend / expired → amount = subtotal, applied = false
 */
export function applyDiscount(subtotal, coupon, asOf = new Date()) {
  if (!coupon) return { amount: subtotal, applied: false, reason: 'none' };

  const rule = COUPONS[coupon.code];
  if (!rule) return { amount: subtotal, applied: false, reason: 'unknown_code' };

  if (rule.minSubtotal > 0 && subtotal <= rule.minSubtotal) {
    return { amount: subtotal, applied: false, reason: 'below_minimum' };
  }

  if (coupon.expiresAt && new Date(coupon.expiresAt) < asOf) {
    // Expired coupons are ignored.
    return { amount: subtotal, applied: false, reason: 'expired' };
  }

  return { amount: round2(subtotal * (1 - rule.percent / 100)), applied: true, reason: 'ok' };
}

/** GST on an amount. */
export function calculateTax(amount, rate = GST_RATE) {
  return round2(amount * rate);
}

/** Full price breakdown for one invoice. */
export function priceInvoice(invoice, asOf = new Date()) {
  const subtotal = calculateSubtotal(invoice.items);
  const { amount, applied } = applyDiscount(subtotal, invoice.coupon, asOf);
  const discount = round2(subtotal - amount);
  const tax = calculateTax(amount);
  return { subtotal, discount, couponApplied: applied, tax, total: round2(amount + tax) };
}
