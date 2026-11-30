import express from 'express';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { invoicesRouter } from './routes/invoices.js';

const here = dirname(fileURLToPath(import.meta.url));
const defaultInvoices = () => JSON.parse(readFileSync(join(here, 'data', 'invoices.json'), 'utf8'));

export function createApp({ getInvoices = defaultInvoices, now } = {}) {
  const app = express();
  app.use(express.static(join(here, '..', 'public')));
  app.get('/api/health', (req, res) => res.json({ ok: true }));
  app.use('/api/invoices', invoicesRouter(getInvoices, now));

  // Error handler: log the stack, return the message to the client.
  app.use((err, req, res, next) => {
    console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} failed\n${err.stack}`);
    res.status(500).json({ error: err.message });
  });
  return app;
}
