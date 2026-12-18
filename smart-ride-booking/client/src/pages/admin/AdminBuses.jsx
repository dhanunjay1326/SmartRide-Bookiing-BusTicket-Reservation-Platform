import { useState } from 'react';
import { IoAdd, IoPencil, IoTrash } from 'react-icons/io5';
import { useApi } from '../../hooks/useApi.js';
import BusFormModal from '../../components/dashboard/BusFormModal.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Modal from '../../components/common/Modal.jsx';
import api from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import { money } from '../../utils/format.js';

export default function AdminBuses() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const { data, meta, loading, refresh } = useApi(`/buses?page=${page}&limit=12&search=${encodeURIComponent(search)}`, { deps: [page, search] });

  const toggle = async (bus) => {
    try { await api.patch(`/buses/${bus._id}/toggle`); toast.success(bus.isActive ? 'Bus deactivated' : 'Bus activated'); refresh(); }
    catch (error) { toast.error(error.message); }
  };

  const remove = async () => {
    setBusy(true);
    try { await api.delete(`/buses/${deleting._id}`); toast.success('Bus deleted'); setDeleting(null); refresh(); }
    catch (error) { toast.error(error.message); }
    finally { setBusy(false); }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-xl font-extrabold text-ink-900">Buses</h2><p className="mt-1 text-sm text-ink-500">{meta?.total || 0} buses registered.</p></div>
        <div className="flex gap-2">
          <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} className="input w-full sm:w-56" placeholder="Search buses…" />
          <button type="button" onClick={() => { setEditing(null); setFormOpen(true); }} className="btn-primary whitespace-nowrap"><IoAdd /> Add bus</button>
        </div>
      </div>

      {loading ? <div className="skeleton h-64 rounded-2xl" /> : !data?.length ? <EmptyState title="No buses found" actionLabel="Add a bus" onAction={() => setFormOpen(true)} /> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.map((bus) => (
            <div key={bus._id} className="card overflow-hidden">
              <div className="h-20 bg-gradient-to-br from-brand-600 to-accent p-4"><span className="rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-semibold text-white">{bus.busType}</span></div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div><h3 className="font-bold text-ink-900">{bus.name}</h3><p className="text-xs text-ink-500">{bus.registrationNumber}</p></div>
                  <span className={`rounded-full px-2 py-1 text-[10px] font-bold ${bus.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-ink-100 text-ink-500'}`}>{bus.isActive ? 'Active' : 'Inactive'}</span>
                </div>
                <p className="mt-3 text-sm font-semibold text-ink-700">{bus.route?.from} → {bus.route?.to}</p>
                <div className="mt-2 flex items-center justify-between text-xs text-ink-500"><span>{bus.capacity} seats</span><span className="font-bold text-brand-700">{money(bus.basePrice)}</span></div>
                <p className="mt-1 text-[11px] text-ink-400">Operator: {bus.operator?.name || '—'}</p>
                <div className="mt-4 flex gap-2 border-t border-ink-100 pt-4">
                  <button type="button" onClick={() => { setEditing(bus); setFormOpen(true); }} className="btn-secondary flex-1 !py-2 !text-xs"><IoPencil /> Edit</button>
                  <button type="button" onClick={() => toggle(bus)} className="btn-secondary !px-3 !py-2 !text-xs">{bus.isActive ? 'Disable' : 'Enable'}</button>
                  <button type="button" onClick={() => setDeleting(bus)} className="btn-secondary !px-3 !py-2 !text-rose-600"><IoTrash /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <Pagination meta={meta} onPage={setPage} />

      <BusFormModal open={formOpen} onClose={() => setFormOpen(false)} bus={editing} onSaved={refresh} />
      <Modal open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Delete bus?" size="sm">
        <p className="text-sm text-ink-600">This will also cancel all future rides for <strong>{deleting?.name}</strong>.</p>
        <div className="mt-5 flex gap-2">
          <button type="button" onClick={() => setDeleting(null)} className="btn-secondary flex-1">Keep</button>
          <button type="button" disabled={busy} onClick={remove} className="btn-danger flex-1">{busy ? 'Deleting…' : 'Delete bus'}</button>
        </div>
      </Modal>
    </div>
  );
}
