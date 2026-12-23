/** Adds whole months to an ISO date (YYYY-MM-DD) and returns an ISO date. */
export function addMonths(isoDate, months) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d.toISOString().slice(0, 10);
}

/** Invoices are due one month after they are issued. */
export function dueDate(issuedOn) {
  return addMonths(issuedOn, 1);
}
