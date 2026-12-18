import { useState } from 'react';
import { IoTicketOutline } from 'react-icons/io5';
import { useApi } from '../hooks/useApi.js';
import BookingCard from '../components/cards/BookingCard.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Pagination from '../components/common/Pagination.jsx';
import Modal from '../components/common/Modal.jsx';
import PageLoader from '../components/common/Spinner.jsx';
import api from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { BOOKING_TABS } from '../utils/constants.js';

export default function MyBookings() {
  const [tab, setTab] = useState('all');
  const [page, setPage] = useState(1);
  const [toCancel, setToCancel] = useState(null);
  const [reason, setReason] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const toast = useToast();
  const { data, meta, loading, error, refresh } = useApi(`/bookings/mine?status=${tab}&page=${page}&limit=8`, { deps: [tab, page] });

  const confirmCancel = async () => {
    if (!toCancel) return;
    setCancelling(true);
    try {
      const result = await api.post(`/bookings/${toCancel._id}/cancel`, { reason });
      toast.success(result.data.refundAmount ? `Cancelled. ₹${result.data.refundAmount} refund initiated.` : 'Booking cancelled.');
      setToCancel(null);
      setReason('');
      refresh();
    } catch (err) { toast.error(err.message); }
    finally { setCancelling(false); }
  };

  return (
    <div className="bg-ink-50 py-8">
      <div className="container-x">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-ink-900 sm:text-3xl">My bookings</h1>
          <p className="mt-1 text-sm text-ink-500">All your journeys, tickets and cancellations in one place.</p>
        </div>

        <div className="mb-5 flex flex-wrap gap-2 border-b border-ink-200">
          {BOOKING_TABS.map((item) => (
            <button key={item.value} type="button" onClick={() => { setTab(item.value); setPage(1); }} className={`border-b-2 px-3 py-2.5 text-sm font-semibold transition ${tab === item.value ? 'border-brand-600 text-brand-700' : 'border-transparent text-ink-500 hover:text-ink-800'}`}>
              {item.label}
            </button>
          ))}
        </div>

        {loading && [1, 2].map((item) => <div key={item} className="skeleton mb-4 h-56 rounded-2xl" />)}
        {error && <EmptyState title="Could not load bookings" description={error.message} actionLabel="Retry" onAction={refresh} />}
        {!loading && !error && (!data || data.length === 0) && (
          <EmptyState icon={IoTicketOutline} title="No bookings yet" description="Your bookings will appear here once you reserve a seat." actionLabel="Find a bus" actionTo="/search?type=buses" />
        )}
        <div className="space-y-4">
          {(data || []).map((booking) => <BookingCard key={booking._id} booking={booking} onCancel={setToCancel} />)}
        </div>
        <Pagination meta={meta} onPage={setPage} />

        <Modal open={Boolean(toCancel)} onClose={() => setToCancel(null)} title="Cancel booking" size="sm">
          {toCancel && (
            <div>
              <p className="text-sm text-ink-600">
                Cancel <strong className="text-ink-900">{toCancel.bookingId}</strong> for {toCancel.from} → {toCancel.to}?
              </p>
              <p className="mt-2 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                Refunds follow our cancellation policy: 90% (&gt;24h), 85% (12–24h), 70% (4–12h), 50% (1–4h). No refund within 1 hour of departure.
              </p>
              <label className="label mt-4">Reason (optional)</label>
              <textarea rows="3" value={reason} onChange={(event) => setReason(event.target.value)} className="input" placeholder="Tell us why you're cancelling" />
              <div className="mt-5 flex gap-2">
                <button type="button" onClick={() => setToCancel(null)} className="btn-secondary flex-1">Keep booking</button>
                <button type="button" disabled={cancelling} onClick={confirmCancel} className="btn-danger flex-1">{cancelling ? 'Cancelling…' : 'Yes, cancel'}</button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </div>
  );
}
