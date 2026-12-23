# Taskly Billing

Invoice dashboard for Taskly: lists invoices with coupon discounts, 18% GST, due dates and totals.

## Run

```bash
npm install
npm start          # http://localhost:3000 (auto-restarts when files change)
npm test           # Vitest unit + API tests
```

## Structure

| Path | What |
|---|---|
| `src/server.js` | Starts the HTTP server |
| `src/app.js` | Express app, static files, error handler |
| `src/routes/invoices.js` | `GET /api/invoices`, `GET /api/invoices/:id` |
| `src/services/pricing.js` | Subtotal, coupon discount, GST, invoice total |
| `src/services/coupons.js` | Coupon catalogue |
| `src/services/dates.js` | Due-date calculation |
| `src/data/invoices.json` | Invoice data |
| `public/` | Invoices page (HTML + JS) |
| `tests/` | Vitest tests |
