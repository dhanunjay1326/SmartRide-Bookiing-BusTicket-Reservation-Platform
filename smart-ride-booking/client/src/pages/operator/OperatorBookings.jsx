import { useState } from 'react';
import { useApi } from '../../hooks/useApi.js';
import Pagination from '../../components/common/Pagination.jsx';
import BookingsTable from '../../components/dashboard/BookingsTable.jsx';
import Modal from '../../components/common/Modal.jsx';
import api from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';

export default function OperatorBookings() {
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [toCancel, setToCancel] = useState(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const query = `/bookings/all?status=${status}&page=${page}&limit=12&search=${encodeURIComponent(search)}`;
  const { data, meta, loading, refresh } = useApi(query, { deps: [status, page, search] });

  const cancel = async () => {
    setBusy(true);
    try {
      const result = await api.post(`/bookings/${toCancel._id}/cancel`, { reason: 'Cancelled by operator' });
      toast.success(result.data.refundAmount ? `Refund of ₹${result.data.refundAmount} initiated` : 'Booking cancelled');
      setToCancel(null);
      refresh();
    } catch (error) { toast.error(error.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-ink-900">Bookings</h2>
          <p className="mt-1 text-sm text-ink-500">{meta?.total || 0} bookings on your routes.</p>
        </div>
        <input
          value={search}
          onChange={(event) => { setSearch(event.target.value); setPage(1); }}
          className="input w-full sm:w-64"
          placeholder="Search booking ID…"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {['all', 'pending', 'confirmed', 'cancelled', 'failed'].map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => { setStatus(value); setPage(1); }}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize transition ${status === value ? 'bg-brand-600 text-white' : 'bg-white text-ink-500 hover:bg-ink-100'}`}
          >
            {value}
          </button>
        ))}
      </div>

      {loading ? <div className="skeleton h-64 rounded-2xl" /> : <BookingsTable bookings={data || []} showUser onCancel={setToCancel} />}
      <Pagination meta={meta} onPage={setPage} />

      <Modal open={Boolean(toCancel)} onClose={() => setToCancel(null)} title="Cancel booking" size="sm">
        <p className="text-sm text-ink-600">
          Cancel <strong>{toCancel?.bookingId}</strong>? The customer's refund will follow the cancellation policy.
        </p>
        <div className="mt-5 flex gap-2">
          <button type="button" onClick={() => setToCancel(null)} className="btn-secondary flex-1">Keep</button>
          <button type="button" disabled={busy} onClick={cancel} className="btn-danger flex-1">{busy ? 'Cancelling…' : 'Cancel booking'}</button>
        </div>
      </Modal>
    </div>
  );
}
