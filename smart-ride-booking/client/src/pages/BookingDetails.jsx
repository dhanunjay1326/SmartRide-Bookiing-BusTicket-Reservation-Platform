import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  IoArrowBack, IoDownloadOutline, IoCheckmarkCircle, IoCloseCircle,
  IoLocationSharp, IoPersonOutline, IoCardOutline,
} from 'react-icons/io5';
import { useApi } from '../hooks/useApi.js';
import PageLoader from '../components/common/Spinner.jsx';
import Badge from '../components/common/Badge.jsx';
import Modal from '../components/common/Modal.jsx';
import api, { downloadFile } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { money, formatDateTime, relative } from '../utils/format.js';

export default function BookingDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { data: booking, loading, error, refresh } = useApi(`/bookings/${id}`);
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  if (loading) return <PageLoader label="Loading booking…" />;
  if (error) return <div className="container-x py-16 text-center text-rose-600">{error.message}</div>;

  const cancel = async () => {
    setCancelling(true);
    try {
      const result = await api.post(`/bookings/${booking._id}/cancel`, { reason: 'Cancelled from booking details' });
      toast.success(result.data.refundAmount ? `Refund of ₹${result.data.refundAmount} initiated` : 'Booking cancelled');
      setConfirming(false);
      refresh();
    } catch (err) { toast.error(err.message); }
    finally { setCancelling(false); }
  };

  const steps = [
    { label: 'Booking created', icon: IoCheckmarkCircle, done: true, at: booking.createdAt },
    { label: 'Payment received', icon: IoCardOutline, done: booking.paymentStatus !== 'pending', at: booking.payment?.createdAt },
    { label: 'Ticket confirmed', icon: IoCheckmarkCircle, done: booking.status === 'confirmed', at: booking.updatedAt },
    ...(booking.status === 'cancelled' ? [{ label: 'Booking cancelled', icon: IoCloseCircle, done: true, at: booking.cancelledAt }] : []),
  ];

  return (
    <div className="bg-ink-50 py-8">
      <div className="container-x max-w-5xl">
        <Link to="/bookings" className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-ink-500 hover:text-brand-600"><IoArrowBack /> All bookings</Link>

        <div className="card mb-5 flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Booking ID</p>
            <h1 className="mt-1 text-xl font-extrabold text-ink-900">{booking.bookingId}</h1>
            <p className="mt-1 text-xs text-ink-500">Booked {relative(booking.createdAt)}</p>
          </div>
          <div className="flex items-center gap-2"><Badge status={booking.status} /><Badge status={booking.paymentStatus} /></div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <div className="card p-6">
              <h2 className="text-base font-bold text-ink-900">Journey details</h2>
              <div className="mt-5 flex items-start gap-5">
                <div className="flex flex-col items-center">
                  <span className="h-3 w-3 rounded-full bg-brand-600" /><span className="h-14 w-px bg-ink-200" /><span className="h-3 w-3 rounded-full bg-accent" />
                </div>
                <div className="flex-1 space-y-8">
                  <div><p className="text-[11px] uppercase text-ink-400">Departure</p><p className="font-bold text-ink-900">{booking.from} · {formatDateTime(booking.travelDate)}</p><p className="text-xs text-ink-500">{booking.boardingPoint}</p></div>
                  <div><p className="text-[11px] uppercase text-ink-400">Arrival</p><p className="font-bold text-ink-900">{booking.to}</p><p className="text-xs text-ink-500">{booking.droppingPoint}</p></div>
                </div>
              </div>
              <div className="mt-6 grid gap-3 border-t border-ink-100 pt-5 text-sm sm:grid-cols-2">
                <p><span className="text-ink-400">Bus:</span> <strong className="text-ink-800">{booking.bus?.name || '—'}</strong></p>
                <p><span className="text-ink-400">Type:</span> <strong className="text-ink-800">{booking.bus?.busType || '—'}</strong></p>
                <p><span className="text-ink-400">Seats:</span> <strong className="text-ink-800">{booking.seats?.map((seat) => seat.number).join(', ')}</strong></p>
                <p><span className="text-ink-400">Ticket no:</span> <strong className="text-ink-800">{booking.ticketNo}</strong></p>
              </div>
            </div>

            <div className="card p-6">
              <h2 className="text-base font-bold text-ink-900"><IoPersonOutline className="mr-2 inline text-brand-600" />Passengers</h2>
              <div className="mt-4 divide-y divide-ink-100">
                {booking.passengers?.map((passenger, index) => (
                  <div key={index} className="flex items-center justify-between py-3 text-sm">
                    <div><p className="font-bold text-ink-900">{passenger.name}</p><p className="text-xs text-ink-500">{passenger.gender || '—'} · {passenger.age || '—'} yrs</p></div>
                    <span className="chip">Seat {passenger.seat || booking.seats?.[index]?.number}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-6">
              <h2 className="text-base font-bold text-ink-900">Booking timeline</h2>
              <div className="mt-5 space-y-5">
                {steps.map(({ label, icon: Icon, done, at }) => (
                  <div key={label} className="flex items-center gap-3">
                    <span className={`flex h-8 w-8 items-center justify-center rounded-full ${done ? 'bg-emerald-100 text-emerald-600' : 'bg-ink-100 text-ink-400'}`}><Icon /></span>
                    <div className="flex-1"><p className={`text-sm font-semibold ${done ? 'text-ink-900' : 'text-ink-400'}`}>{label}</p>{at && <p className="text-[11px] text-ink-400">{formatDateTime(at)}</p>}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="space-y-5">
            <div className="card p-5">
              <h3 className="text-sm font-bold text-ink-900">Payment summary</h3>
              <div className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-ink-500"><span>Base fare</span><span>{money(booking.subtotal)}</span></div>
                <div className="flex justify-between text-ink-500"><span>Discount</span><span className="text-emerald-600">− {money(booking.discount)}</span></div>
                <div className="flex justify-between text-ink-500"><span>Taxes</span><span>{money(booking.tax)}</span></div>
                <div className="flex justify-between border-t border-dashed border-ink-200 pt-3 font-bold text-ink-900"><span>Total</span><span className="text-brand-700">{money(booking.totalAmount)}</span></div>
                {booking.refundAmount > 0 && <div className="flex justify-between text-emerald-700"><span>Refunded</span><span>{money(booking.refundAmount)}</span></div>}
              </div>
              {booking.payment && <p className="mt-3 truncate rounded-lg bg-ink-50 p-2 text-[11px] text-ink-500">Ref: {booking.payment.providerPaymentId || booking.payment.orderId}</p>}
            </div>
            <div className="card space-y-2 p-5">
              <button type="button" onClick={() => downloadFile(`/bookings/${booking._id}/ticket`, `${booking.bookingId}.pdf`)} className="btn-primary w-full"><IoDownloadOutline /> Download ticket</button>
              {booking.status === 'pending' && <Link to={`/checkout?booking=${booking._id}`} className="btn-secondary w-full">Complete payment</Link>}
              {['pending', 'confirmed'].includes(booking.status) && <button type="button" onClick={() => setConfirming(true)} className="btn-ghost w-full !text-rose-600">Cancel booking</button>}
            </div>
            <div className="rounded-xl border border-ink-200 bg-white p-4 text-xs leading-5 text-ink-500">
              <strong className="text-ink-800">Need help?</strong> Contact support with your booking ID and we'll sort it out.
            </div>
          </aside>
        </div>

        <Modal open={confirming} onClose={() => setConfirming(false)} title="Cancel this booking?" size="sm">
          <p className="text-sm text-ink-600">A refund will be initiated based on the cancellation policy. This action cannot be undone.</p>
          <div className="mt-5 flex gap-2">
            <button type="button" onClick={() => setConfirming(false)} className="btn-secondary flex-1">Go back</button>
            <button type="button" disabled={cancelling} onClick={cancel} className="btn-danger flex-1">{cancelling ? 'Cancelling…' : 'Confirm cancellation'}</button>
          </div>
        </Modal>
      </div>
    </div>
  );
}
