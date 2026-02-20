export const fmt = (n = 0, currency = 'INR') => {
  if (currency === 'INR') return `₹${Number(n).toLocaleString('en-IN')}`;
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(n);
};

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export const fmtShortDate = (d) =>
  new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

export const monthLabel = (m) =>
  new Date(m + '-01').toLocaleString('en-IN', { month: 'long', year: 'numeric' });

export const currentMonth = () => new Date().toISOString().slice(0, 7);
