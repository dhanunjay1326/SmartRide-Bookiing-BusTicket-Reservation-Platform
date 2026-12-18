import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { IoAdd } from 'react-icons/io5';
import { useApi } from '../../hooks/useApi.js';
import Pagination from '../../components/common/Pagination.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import Modal from '../../components/common/Modal.jsx';
import api from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';

export default function AdminOperators() {
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();
  const { data, meta, loading, refresh } = useApi(`/admin/operators?page=${page}&limit=12`, { deps: [page] });
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const create = async (values) => {
    setSubmitting(true);
    try {
      await api.post('/admin/operators', values);
      toast.success('Operator created');
      reset(); setOpen(false); refresh();
    } catch (error) { toast.error(error.message); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-xl font-extrabold text-ink-900">Transport operators</h2><p className="mt-1 text-sm text-ink-500">{meta?.total || 0} partners on the platform.</p></div>
        <button type="button" onClick={() => setOpen(true)} className="btn-primary"><IoAdd /> Add operator</button>
      </div>

      {loading ? <div className="skeleton h-64 rounded-2xl" /> : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Operator</th><th>Company</th><th>License</th><th>Phone</th><th>Joined</th><th>Status</th></tr></thead>
            <tbody>
              {(data || []).map((operator) => (
                <tr key={operator._id}>
                  <td><div className="flex items-center gap-2.5"><Avatar name={operator.name} size="sm" /><div><p className="font-bold text-ink-900">{operator.name}</p><p className="text-[11px] text-ink-400">{operator.email}</p></div></div></td>
                  <td>{operator.operatorInfo?.companyName || '—'}</td>
                  <td>{operator.operatorInfo?.licenseNumber || '—'}</td>
                  <td>{operator.phone || '—'}</td>
                  <td className="text-xs">{new Date(operator.createdAt).toLocaleDateString('en-IN')}</td>
                  <td><span className={`rounded-full px-2 py-1 text-[10px] font-bold ${operator.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{operator.isActive ? 'Active' : 'Inactive'}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination meta={meta} onPage={setPage} />

      <Modal open={open} onClose={() => setOpen(false)} title="Add an operator" size="sm">
        <form onSubmit={handleSubmit(create)} className="space-y-4">
          <div><label className="label">Name</label><input {...register('name', { required: true })} className="input" /></div>
          <div><label className="label">Email</label><input type="email" {...register('email', { required: true })} className="input" /></div>
          <div><label className="label">Phone</label><input {...register('phone')} className="input" /></div>
          <div><label className="label">Company</label><input {...register('companyName')} className="input" /></div>
          <div><label className="label">License number</label><input {...register('licenseNumber')} className="input" /></div>
          <div><label className="label">Initial password</label><input {...register('password')} className="input" defaultValue="Operator@123" /><p className="mt-1 text-[11px] text-ink-400">Default: Operator@123</p></div>
          {errors.email && <p className="text-xs text-rose-600">Valid email required</p>}
          <button type="submit" disabled={submitting} className="btn-primary w-full !py-3">{submitting ? 'Creating…' : 'Create operator'}</button>
        </form>
      </Modal>
    </div>
  );
}
