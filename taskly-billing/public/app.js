const inr = (n) => '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

async function load() {
  const app = document.getElementById('app');
  try {
    const res = await fetch('/api/invoices');
    const body = await res.json();
    if (!res.ok) throw new Error(body.error || `HTTP ${res.status}`);
    const { invoices, totals } = body;
    app.innerHTML = `
      <div class="cards">
        <div class="card"><div class="label">Invoices</div><div class="value">${invoices.length}</div></div>
        <div class="card"><div class="label">Total billed</div><div class="value">${inr(totals.billed)}</div></div>
        <div class="card"><div class="label">Outstanding</div><div class="value">${inr(totals.outstanding)}</div></div>
      </div>
      <table>
        <thead><tr><th>Invoice</th><th>Customer</th><th>Status</th><th>Issued</th><th>Due</th><th>Coupon</th>
          <th class="num">Subtotal</th><th class="num">Discount</th><th class="num">GST 18%</th><th class="num">Total</th></tr></thead>
        <tbody>${invoices.map((i) => `
          <tr><td>${esc(i.id)}</td><td>${esc(i.customer)}</td><td><span class="pill ${esc(i.status)}">${esc(i.status)}</span></td>
            <td>${esc(i.issuedOn)}</td><td>${esc(i.dueOn)}</td><td class="coupon">${esc(i.coupon ?? '—')}</td>
            <td class="num">${inr(i.subtotal)}</td><td class="num">${i.discount ? '−' + inr(i.discount) : '—'}</td>
            <td class="num">${inr(i.tax)}</td><td class="num"><b>${inr(i.total)}</b></td></tr>`).join('')}
        </tbody>
      </table>`;
  } catch (err) {
    app.innerHTML = `<div class="error"><h2>Something went wrong while loading invoices</h2>
      Please try again or contact support.<code>${esc(err.message)}</code></div>`;
  }
}
load();
