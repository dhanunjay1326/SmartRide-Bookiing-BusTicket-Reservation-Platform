import { useState } from 'react';
import { useApi } from '../../hooks/useApi.js';
import Pagination from '../../components/common/Pagination.jsx';
import Badge from '../../components/common/Badge.jsx';
import Modal from '../../components/common/Modal.jsx';
import api from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import { money, formatDateTime } from '../../utils/format.js';

export default function AdminPayments() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('all');
  const [toRefund, setToRefund] = useState(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const { data, meta, loading, refresh } = useApi(`/payments?page=${page}&limit=12&status=${status}`, { deps: [page, status] });

  const refund = async () => {
    setBusy(true);
    try { await api.post(`/payments/${toRefund._id}/refund`, { reason: 'Refunded by administrator' }); toast.success('Refund processed'); setToRefund(null); refresh(); }
    catch (error) { toast.error(error.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-xl font-extrabold text-ink-900">Transactions</h2><p className="mt-1 text-sm text-ink-500">{meta?.total || 0} payment records.</p></div>
        <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="input w-auto">
          <option value="all">All statuses</option><option value="created">Created</option><option value="captured">Captured</option><option value="refunded">Refunded</option><option value="failed">Failed</option>
        </select>
      </div>

      {loading ? <div className="skeleton h-64 rounded-2xl" /> : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Order</th><th>Booking</th><th>Amount</th><th>Method</th><th>Provider</th><th>Status</th><th>Date</th><th></th></tr></thead>
            <tbody>
              {(data || []).map((payment) => (
                <tr key={payment._id}>
                  <td><span className="font-mono text-xs text-ink-700">{payment.orderId}</span></td>
                  <td className="text-xs">{payment.booking || '—'}</td>
                  <td className="font-bold text-ink-900">{money(payment.amount)}</td>
                  <td>{payment.method || '—'}</td>
                  <td className="capitalize">{payment.provider}</td>
                  <td><Badge status={payment.status} /></td>
                  <td className="text-xs">{formatDateTime(payment.createdAt)}</td>
                  <td>{payment.status === 'captured' && <button type="button" onClick={() => setToRefund(payment)} className="text-xs font-bold text-rose-600 hover:underline">Refund</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination meta={meta} onPage={setPage} />

      <Modal open={Boolean(toRefund)} onClose={() => setToRefund(null)} title="Process refund" size="sm">
        <p className="text-sm text-ink-600">Refund <strong>{money(toRefund?.amount)}</strong> for order <span className="font-mono text-xs">{toRefund?.orderId}</span>?</p>
        <div className="mt-5 flex gap-2">
          <button type="button" onClick={() => setToRefund(null)} className="btn-secondary flex-1">Cancel</button>
          <button type="button" disabled={busy} onClick={refund} className="btn-danger flex-1">{busy ? 'Processing…' : 'Refund'}</button>
        </div>
      </Modal>
    </div>
  );
}
