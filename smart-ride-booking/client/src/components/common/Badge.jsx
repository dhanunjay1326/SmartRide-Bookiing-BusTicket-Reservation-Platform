import { statusTone, capitalize } from '../../utils/format.js';

export default function Badge({ status, children, className = '' }) {
  const label = children ?? capitalize(status);
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${statusTone(status)} ${className}`}>
      {label}
    </span>
  );
}
