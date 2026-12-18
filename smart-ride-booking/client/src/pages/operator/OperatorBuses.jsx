import { useState } from 'react';
import { IoAdd, IoPencil, IoTrash } from 'react-icons/io5';
import { useAuth } from '../../context/AuthContext.jsx';
import { useApi } from '../../hooks/useApi.js';
import BusFormModal from '../../components/dashboard/BusFormModal.jsx';
import Modal from '../../components/common/Modal.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import api from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import { money } from '../../utils/format.js';

export default function OperatorBuses() {
  const { user } = useAuth();
  const toast = useToast();
  const { data, loading, refresh } = useApi(`/buses?operatorId=${user?._id}&limit=50`);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const toggle = async (bus) => {
    try { await api.patch(`/buses/${bus._id}/toggle`); toast.success('Status updated'); refresh(); }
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
        <div><h2 className="text-xl font-extrabold text-ink-900">My buses</h2><p className="mt-1 text-sm text-ink-500">Manage your fleet and route details.</p></div>
        <button type="button" onClick={() => { setEditing(null); setFormOpen(true); }} className="btn-primary"><IoAdd /> Add bus</button>
      </div>

      {loading ? <div className="skeleton h-64 rounded-2xl" /> : !data?.length ? <EmptyState title="No buses yet" description="Add your first bus to start publishing rides." actionLabel="Add a bus" onAction={() => setFormOpen(true)} /> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {data.map((bus) => (
            <div key={bus._id} className="card overflow-hidden">
              <div className="h-2 bg-gradient-to-r from-brand-600 to-accent" />
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div><h3 className="font-bold text-ink-900">{bus.name}</h3><p className="text-xs text-ink-500">{bus.registrationNumber}</p></div>
                  <span className={`rounded-full px-2 py-1 text-[10px] font-bold ${bus.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-ink-100 text-ink-500'}`}>{bus.isActive ? 'Active' : 'Inactive'}</span>
                </div>
                <p className="mt-3 text-sm font-semibold text-ink-700">{bus.route?.from} → {bus.route?.to}</p>
                <p className="mt-1 text-xs text-ink-500">★ {bus.rating?.average} · {bus.capacity} seats · {money(bus.basePrice)}</p>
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

      <BusFormModal open={formOpen} onClose={() => setFormOpen(false)} bus={editing} onSaved={refresh} />
      <Modal open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Delete bus?" size="sm">
        <p className="text-sm text-ink-600">This will cancel all future rides for <strong>{deleting?.name}</strong>.</p>
        <div className="mt-5 flex gap-2">
          <button type="button" onClick={() => setDeleting(null)} className="btn-secondary flex-1">Keep</button>
          <button type="button" disabled={busy} onClick={remove} className="btn-danger flex-1">{busy ? 'Deleting…' : 'Delete'}</button>
        </div>
      </Modal>
    </div>
  );
}
