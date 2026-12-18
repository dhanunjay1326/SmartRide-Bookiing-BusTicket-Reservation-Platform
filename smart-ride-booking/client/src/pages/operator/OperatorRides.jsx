import { useState } from 'react';
import { IoAdd, IoPencil, IoTrash } from 'react-icons/io5';
import { useAuth } from '../../context/AuthContext.jsx';
import { useApi } from '../../hooks/useApi.js';
import RideFormModal from '../../components/dashboard/RideFormModal.jsx';
import Modal from '../../components/common/Modal.jsx';
import Badge from '../../components/common/Badge.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import api from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import { money, formatDateTime } from '../../utils/format.js';

export default function OperatorRides() {
  const { user } = useAuth();
  const toast = useToast();
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const { data, meta, loading, refresh } = useApi(`/rides?operatorId=${user?._id}&page=${page}&limit=12`, { deps: [page] });

  const setStatus = async (ride, status) => {
    try { await api.patch(`/rides/${ride._id}/status`, { status }); toast.success('Ride status updated'); refresh(); }
    catch (error) { toast.error(error.message); }
  };
  const remove = async () => {
    setBusy(true);
    try { await api.delete(`/rides/${deleting._id}`); toast.success('Ride deleted'); setDeleting(null); refresh(); }
    catch (error) { toast.error(error.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-xl font-extrabold text-ink-900">Ride schedules</h2><p className="mt-1 text-sm text-ink-500">{meta?.total || 0} rides published.</p></div>
        <button type="button" onClick={() => { setEditing(null); setFormOpen(true); }} className="btn-primary"><IoAdd /> Schedule a ride</button>
      </div>

      {loading ? <div className="skeleton h-64 rounded-2xl" /> : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Route</th><th>Departure</th><th>Bus</th><th>Seats</th><th>Price</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {(data || []).map((ride) => (
                <tr key={ride._id}>
                  <td><span className="font-bold text-ink-900">{ride.from} → {ride.to}</span><span className="block text-[11px] text-ink-400">{ride.boardingPoint}</span></td>
                  <td className="whitespace-nowrap text-xs">{formatDateTime(ride.departure)}</td>
                  <td className="text-xs">{ride.bus?.name || '—'}</td>
                  <td>{ride.totalSeats}</td>
                  <td className="font-bold text-ink-900">{money(ride.price)}</td>
                  <td><Badge status={ride.status} /></td>
                  <td className="whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => { setEditing(ride); setFormOpen(true); }} className="text-brand-600" title="Edit"><IoPencil /></button>
                      {ride.status === 'scheduled' && <button type="button" onClick={() => setStatus(ride, 'cancelled')} className="text-amber-600 hover:underline">Cancel ride</button>}
                      {ride.status === 'cancelled' && <button type="button" onClick={() => setStatus(ride, 'scheduled')} className="text-emerald-600 hover:underline">Publish</button>}
                      <button type="button" onClick={() => setDeleting(ride)} className="text-rose-600" title="Delete"><IoTrash /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination meta={meta} onPage={setPage} />

      <RideFormModal open={formOpen} onClose={() => setFormOpen(false)} ride={editing} onSaved={refresh} />
      <Modal open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Delete ride?" size="sm">
        <p className="text-sm text-ink-600">This will remove the schedule permanently. Existing bookings are preserved.</p>
        <div className="mt-5 flex gap-2">
          <button type="button" onClick={() => setDeleting(null)} className="btn-secondary flex-1">Keep</button>
          <button type="button" disabled={busy} onClick={remove} className="btn-danger flex-1">{busy ? 'Deleting…' : 'Delete'}</button>
        </div>
      </Modal>
    </div>
  );
}
