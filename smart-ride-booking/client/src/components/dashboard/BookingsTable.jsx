import { Link } from 'react-router-dom';
import Badge from '../common/Badge.jsx';
import EmptyState from '../common/EmptyState.jsx';
import { money, formatDateTime } from '../../utils/format.js';

export default function BookingsTable({ bookings = [], showUser = false, onCancel }) {
  if (!bookings.length) return <EmptyState title="No bookings found" description="Bookings will show up here as they are created." />;
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Booking ID</th>
            {showUser && <th>Customer</th>}
            <th>Route</th>
            <th>Travel date</th>
            <th>Seats</th>
            <th>Amount</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((booking) => (
            <tr key={booking._id}>
              <td><span className="font-bold text-ink-900">{booking.bookingId}</span><span className="block text-[11px] text-ink-400">{formatDateTime(booking.createdAt)}</span></td>
              {showUser && <td><span className="font-medium text-ink-800">{booking.user?.name || '—'}</span><span className="block text-[11px] text-ink-400">{booking.user?.email}</span></td>}
              <td><span className="font-medium text-ink-800">{booking.from} → {booking.to}</span><span className="block text-[11px] text-ink-400">{booking.bus?.name}</span></td>
              <td className="whitespace-nowrap text-xs">{formatDateTime(booking.travelDate)}</td>
              <td>{booking.seats?.map((seat) => seat.number).join(', ')}</td>
              <td className="font-bold text-ink-900">{money(booking.totalAmount)}</td>
              <td><div className="flex flex-wrap gap-1"><Badge status={booking.status} /><Badge status={booking.paymentStatus} /></div></td>
              <td className="whitespace-nowrap">
                <div className="flex items-center gap-2">
                  <Link to={`/bookings/${booking._id}`} className="text-xs font-bold text-brand-600 hover:underline">View</Link>
                  {onCancel && ['pending', 'confirmed'].includes(booking.status) && (
                    <button type="button" onClick={() => onCancel(booking)} className="text-xs font-bold text-rose-600 hover:underline">Cancel</button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
