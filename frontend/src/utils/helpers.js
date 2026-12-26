const DAY = 24 * 60 * 60 * 1000;

// Extracts the message sent by our API ({ message }) or a friendly fallback
export const getErrorMessage = (err) =>
  err?.response?.data?.message ||
  (err?.code === 'ERR_NETWORK' ? 'Cannot reach the server. Please try again later.' : err?.message) ||
  'Something went wrong';

export const formatDate = (d) => (d ? new Date(d).toLocaleDateString([], { dateStyle: 'medium' }) : '—');
export const formatDateTime = (d) => (d ? new Date(d).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '—');
export const formatShort = (d) =>
  new Date(d).toLocaleString([], { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

// Same rule as the back-end: 0 -> normal, 1-2 -> warning, 3+ -> high
export const riskFromCount = (n) => (n >= 3 ? 'high' : n >= 1 ? 'warning' : 'normal');

export const countAbnormalSince = (measurements, days = 7) =>
  measurements.filter((m) => m.isAbnormal && new Date(m.measuredAt).getTime() >= Date.now() - days * DAY).length;

// Where a logged-in user lands
export const homePathFor = (user) => (user?.role === 'admin' ? '/doctor' : '/patient');
