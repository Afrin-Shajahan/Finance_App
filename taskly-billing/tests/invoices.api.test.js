import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';

const fixture = [
  { id: 'INV-1', customer: 'A', issuedOn: '2026-11-02', status: 'paid', items: [{ qty: 1, unitPrice: 1000 }], coupon: null },
  { id: 'INV-2', customer: 'B', issuedOn: '2026-11-10', status: 'open', items: [{ qty: 1, unitPrice: 5000 }], coupon: { code: 'SAVE20', expiresAt: '2027-01-31' } },
];
const app = createApp({ getInvoices: () => fixture, now: () => new Date('2026-11-25T00:00:00Z') });

describe('GET /api/invoices', () => {
  it('returns every invoice with its price breakdown', async () => {
    const res = await request(app).get('/api/invoices');
    expect(res.status).toBe(200);
    expect(res.body.invoices).toHaveLength(2);
    expect(res.body.invoices[1]).toMatchObject({ id: 'INV-2', subtotal: 5000, discount: 1000, tax: 720, total: 4720, dueOn: '2026-12-10' });
  });
  it('totals billed and outstanding amounts', async () => {
    const res = await request(app).get('/api/invoices');
    expect(res.body.totals).toEqual({ billed: 1180 + 4720, outstanding: 4720 });
  });
});

describe('GET /api/invoices/:id', () => {
  it('returns one invoice', async () => {
    const res = await request(app).get('/api/invoices/INV-1');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: 'INV-1', total: 1180 });
  });
  it('returns 404 for an unknown invoice', async () => {
    const res = await request(app).get('/api/invoices/NOPE');
    expect(res.status).toBe(404);
  });
});

describe('invoices with an expired coupon', () => {
  const expired = { id: 'INV-X', customer: 'C', issuedOn: '2026-11-20', status: 'open', items: [{ qty: 1, unitPrice: 3999 }], coupon: { code: 'SAVE20', expiresAt: '2026-10-31' } };
  const expiredApp = createApp({ getInvoices: () => [...fixture, expired], now: () => new Date('2026-11-25T00:00:00Z') });
  it('lists invoices with 200 and prices the expired-coupon invoice without discount', async () => {
    const res = await request(expiredApp).get('/api/invoices');
    expect(res.status).toBe(200);
    expect(res.body.invoices[2]).toMatchObject({ id: 'INV-X', subtotal: 3999, discount: 0, couponApplied: false });
  });
  it('returns 200 for a single invoice with an expired coupon', async () => {
    const res = await request(expiredApp).get('/api/invoices/INV-X');
    expect(res.status).toBe(200);
  });
});

describe('GET /api/health', () => {
  it('is ok', async () => {
    expect((await request(app).get('/api/health')).body).toEqual({ ok: true });
  });
});
