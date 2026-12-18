import { Link } from 'react-router-dom';
import { IoBusOutline, IoCalendarOutline, IoDownloadOutline } from 'react-icons/io5';
import Badge from '../common/Badge.jsx';
import { money, formatDateTime } from '../../utils/format.js';
import { downloadFile } from '../../api/client.js';

export default function BookingCard({ booking, onCancel, compact = false }) {
  const ride = booking.ride;
  const bus = booking.bus;
  return (
    <article className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 bg-ink-50/60 px-5 py-3">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-ink-900">{booking.bookingId}</span>
          <Badge status={booking.status} />
          <Badge status={booking.paymentStatus} className="hidden sm:inline-flex" />
        </div>
        <p className="text-xs text-ink-400">Booked {formatDateTime(booking.createdAt)}</p>
      </div>

      <div className="p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><IoBusOutline /></span>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-base font-bold text-ink-900">{booking.from} <span className="text-brand-600">→</span> {booking.to}</h3>
            <p className="text-sm text-ink-500">{bus?.name || 'Smart Ride'} · {bus?.busType}</p>
          </div>
          <div className="text-right">
            <p className="text-lg font-extrabold text-ink-900">{money(booking.totalAmount)}</p>
            <p className="text-[11px] text-ink-400">{booking.seats?.length} seat(s)</p>
          </div>
        </div>

        <div className="mt-4 grid gap-2 text-xs text-ink-600 sm:grid-cols-2">
          <p className="flex items-center gap-2"><IoCalendarOutline className="text-ink-400" /> {formatDateTime(ride?.departure || booking.travelDate)}</p>
          <p>Seats: <span className="font-bold text-ink-800">{booking.seats?.map((seat) => seat.number).join(', ')}</span></p>
          <p className="truncate">Boarding: {booking.boardingPoint}</p>
          <p className="truncate">Dropping: {booking.droppingPoint}</p>
        </div>

        {!compact && (
          <div className="mt-5 flex flex-wrap gap-2 border-t border-ink-100 pt-4">
            <Link to={`/bookings/${booking._id}`} className="btn-secondary !px-3 !py-2">View details</Link>
            <button type="button" onClick={() => downloadFile(`/bookings/${booking._id}/ticket`, `${booking.bookingId}.pdf`)} className="btn-ghost !px-3 !py-2">
              <IoDownloadOutline /> Ticket
            </button>
            {['pending', 'confirmed'].includes(booking.status) && onCancel && (
              <button type="button" onClick={() => onCancel(booking)} className="btn-ghost !px-3 !py-2 !text-rose-600 hover:!bg-rose-50">Cancel booking</button>
            )}
            {booking.status === 'pending' && (
              <Link to={`/checkout?booking=${booking._id}`} className="btn-primary !px-3 !py-2">Complete payment</Link>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
