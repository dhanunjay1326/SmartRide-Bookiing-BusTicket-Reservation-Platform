import { useState } from 'react';
import { useApi } from '../../hooks/useApi.js';
import Pagination from '../../components/common/Pagination.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import api from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';

export default function AdminCustomers() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const toast = useToast();
  const query = `/users?role=customer&page=${page}&limit=12&search=${encodeURIComponent(search)}`;
  const { data, meta, loading, refresh } = useApi(query, { deps: [page, search] });

  const toggle = async (user) => {
    try { await api.put(`/users/${user._id}`, { isActive: !user.isActive }); toast.success('Account status updated'); refresh(); }
    catch (error) { toast.error(error.message); }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-xl font-extrabold text-ink-900">Customers</h2><p className="mt-1 text-sm text-ink-500">{meta?.total || 0} registered travellers.</p></div>
        <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} className="input w-full sm:w-64" placeholder="Search by name or email…" />
      </div>

      {loading ? <div className="skeleton h-64 rounded-2xl" /> : (
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Customer</th><th>Phone</th><th>City</th><th>Verified</th><th>Joined</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {(data || []).map((user) => (
                <tr key={user._id}>
                  <td><div className="flex items-center gap-2.5"><Avatar name={user.name} size="sm" /><div><p className="font-bold text-ink-900">{user.name}</p><p className="text-[11px] text-ink-400">{user.email}</p></div></div></td>
                  <td>{user.phone || '—'}</td>
                  <td>{user.address?.city || '—'}</td>
                  <td>{user.isVerified ? <span className="text-emerald-600">✓</span> : <span className="text-amber-500">Pending</span>}</td>
                  <td className="text-xs">{new Date(user.createdAt).toLocaleDateString('en-IN')}</td>
                  <td><span className={`rounded-full px-2 py-1 text-[10px] font-bold ${user.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{user.isActive ? 'Active' : 'Inactive'}</span></td>
                  <td><button type="button" onClick={() => toggle(user)} className="text-xs font-bold text-brand-600 hover:underline">{user.isActive ? 'Deactivate' : 'Activate'}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination meta={meta} onPage={setPage} />
    </div>
  );
}
