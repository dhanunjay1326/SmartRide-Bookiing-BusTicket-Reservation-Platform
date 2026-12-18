import { Link } from 'react-router-dom';
import { IoBusOutline, IoTimeOutline } from 'react-icons/io5';
import { money, formatDateTime, duration } from '../../utils/format.js';

export default function RideCard({ ride }) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-ink-200 bg-white p-4 transition hover:border-brand-300">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><IoBusOutline /></span>
          <div>
            <p className="text-sm font-bold text-ink-900">{ride.from} → {ride.to}</p>
            <p className="text-xs text-ink-500">{ride.bus?.name || 'Bus'}</p>
          </div>
        </div>
        <span className="text-sm font-bold text-brand-700">{money(ride.price)}</span>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-500">
        <span className="flex items-center gap-1"><IoTimeOutline /> {formatDateTime(ride.departure)}</span>
        <span>{duration(ride.durationMinutes)}</span>
      </div>
      <Link to={`/seats/${ride._id}`} className="btn-secondary w-full !py-2">View seats</Link>
    </div>
  );
}
