import { useState } from 'react';
import { IoWalletOutline, IoTicketOutline, IoStatsChartOutline, IoBusOutline } from 'react-icons/io5';
import { useApi } from '../../hooks/useApi.js';
import StatCard from '../../components/cards/StatCard.jsx';
import Badge from '../../components/common/Badge.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import { RevenueChart } from '../../components/charts/DashboardCharts.jsx';
import { money, formatDateTime } from '../../utils/format.js';

export default function OperatorEarnings() {
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const { data: stats, loading: statsLoading } = useApi('/operator/dashboard');
  const { data: payments, meta, loading } = useApi(`/payments?page=${page}&limit=10&status=${status}`, { deps: [page, status] });

  const overview = stats?.overview || {};
  const average = overview.confirmedBookings
    ? Math.round(Number(overview.revenue || 0) / overview.confirmedBookings)
    : 0;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-ink-900">Earnings</h2>
        <p className="mt-1 text-sm text-ink-500">Revenue collected from bookings on your buses.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Net revenue" value={money(overview.revenue)} hint="Confirmed and pending bookings" icon={IoWalletOutline} />
        <StatCard label="Confirmed bookings" value={overview.confirmedBookings || 0} hint={`${overview.bookings || 0} total bookings`} icon={IoTicketOutline} tone="emerald" />
        <StatCard label="Average ticket" value={money(average)} hint="Revenue per confirmed booking" icon={IoStatsChartOutline} tone="sky" />
        <StatCard label="Active fleet" value={overview.buses || 0} hint={`${overview.rides || 0} scheduled rides`} icon={IoBusOutline} tone="amber" />
      </div>

      <RevenueChart data={stats?.revenueTrend || []} />

      <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
        <div className="card p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-ink-900">Transactions</h3>
              <p className="text-xs text-ink-500">{meta?.total || 0} payment records.</p>
            </div>
            <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="input w-auto !py-2 !text-xs">
              <option value="all">All statuses</option>
              <option value="created">Created</option>
              <option value="captured">Captured</option>
              <option value="refunded">Refunded</option>
              <option value="failed">Failed</option>
            </select>
          </div>
          {loading ? <div className="skeleton h-56 rounded-xl" /> : (
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Order</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th></tr></thead>
                <tbody>
                  {(payments || []).map((payment) => (
                    <tr key={payment._id}>
                      <td><span className="font-mono text-xs text-ink-700">{payment.orderId}</span></td>
                      <td className="font-bold text-ink-900">{money(payment.amount)}</td>
                      <td className="text-xs">{payment.method || payment.provider || '—'}</td>
                      <td><Badge status={payment.status} /></td>
                      <td className="whitespace-nowrap text-xs">{formatDateTime(payment.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Pagination meta={meta} onPage={setPage} compact />
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-bold text-ink-900">Top performing buses</h3>
          <div className="mt-4 space-y-3">
            {(stats?.topBuses || []).map((bus, index) => (
              <div key={bus.registrationNumber} className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-xs font-bold text-brand-700">{index + 1}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink-800">{bus.name}</p>
                  <p className="text-[11px] text-ink-400">{bus.registrationNumber}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-ink-900">{money(bus.revenue)}</p>
                  <p className="text-[11px] text-ink-400">{bus.bookings} bookings</p>
                </div>
              </div>
            ))}
            {!statsLoading && !stats?.topBuses?.length && <p className="text-sm text-ink-400">No earnings to show yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
