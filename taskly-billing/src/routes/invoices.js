import { Router } from 'express';
import { priceInvoice } from '../services/pricing.js';
import { dueDate } from '../services/dates.js';

export function invoicesRouter(getInvoices, now = () => new Date()) {
  const router = Router();

  router.get('/', (req, res) => {
    const asOf = now();
    const rows = getInvoices().map((inv) => {
      const price = priceInvoice(inv, asOf);
      return {
        id: inv.id,
        customer: inv.customer,
        status: inv.status,
        issuedOn: inv.issuedOn,
        dueOn: dueDate(inv.issuedOn),
        coupon: inv.coupon?.code ?? null,
        ...price,
      };
    });
    const totals = rows.reduce(
      (acc, r) => ({ billed: acc.billed + r.total, outstanding: acc.outstanding + (r.status === 'paid' ? 0 : r.total) }),
      { billed: 0, outstanding: 0 },
    );
    res.json({ invoices: rows, totals: { billed: Math.round(totals.billed * 100) / 100, outstanding: Math.round(totals.outstanding * 100) / 100 } });
  });

  router.get('/:id', (req, res) => {
    const inv = getInvoices().find((i) => i.id === req.params.id);
    if (!inv) return res.status(404).json({ error: `Invoice ${req.params.id} not found` });
    res.json({ ...inv, dueOn: dueDate(inv.issuedOn), ...priceInvoice(inv, now()) });
  });

  return router;
}
