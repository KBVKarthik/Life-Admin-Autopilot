function daysUntil(dateStr) {
  if (!dateStr) return Infinity;
  const d = new Date(dateStr);
  const now = new Date();
  return Math.ceil((d - now) / (1000 * 60 * 60 * 24));
}

function score({ due_date, amount, metadata }) {
  // base on urgency (days), financial risk (amount), health flag in metadata
  const days = daysUntil(due_date);
  let s = 0;
  if (days <= 0) s += 100; else s += Math.max(0, 50 - days);
  if (amount) s += Math.min(30, Math.log10(Math.abs(amount) + 1) * 10);
  if (metadata && metadata.health_risk) s += 50;
  return Math.round(s * 100) / 100;
}

module.exports = { score };
