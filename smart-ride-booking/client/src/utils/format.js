import { format, formatDistanceToNow, parseISO } from 'date-fns';

export const money = (value) => `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

export const toDate = (value) => (value ? (value instanceof Date ? value : parseISO(value)) : new Date());

export const formatDate = (value, pattern = 'EEE, dd MMM yyyy') => format(toDate(value), pattern);
export const formatTime = (value) => format(toDate(value), 'hh:mm a');
export const formatDateTime = (value) => format(toDate(value), 'dd MMM yyyy, hh:mm a');
export const dateInputValue = (value = new Date()) => format(toDate(value), 'yyyy-MM-dd');

export const duration = (minutes) => {
  const value = Number(minutes) || 0;
  const hours = Math.floor(value / 60);
  const mins = value % 60;
  return hours ? `${hours}h ${mins ? `${mins}m` : ''}`.trim() : `${mins}m`;
};

export const relative = (value) => formatDistanceToNow(toDate(value), { addSuffix: true });

export const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('');

export const statusTone = (status = '') => ({
  confirmed: 'bg-emerald-100 text-emerald-700',
  paid: 'bg-emerald-100 text-emerald-700',
  captured: 'bg-emerald-100 text-emerald-700',
  available: 'bg-emerald-100 text-emerald-700',
  pending: 'bg-amber-100 text-amber-700',
  created: 'bg-amber-100 text-amber-700',
  locked: 'bg-amber-100 text-amber-700',
  cancelled: 'bg-rose-100 text-rose-700',
  failed: 'bg-rose-100 text-rose-700',
  refunded: 'bg-sky-100 text-sky-700',
  booked: 'bg-ink-200 text-ink-600',
  scheduled: 'bg-brand-100 text-brand-700',
}[status.toLowerCase()] || 'bg-ink-100 text-ink-600');

export const capitalize = (value = '') => value.charAt(0).toUpperCase() + value.slice(1);

export const fileUrl = (path) => {
  if (!path) return '';
  if (/^https?:\/\//.test(path)) return path;
  return path.startsWith('/') ? path : `/uploads/${path}`;
};
