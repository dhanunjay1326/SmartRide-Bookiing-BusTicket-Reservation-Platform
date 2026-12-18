import { useState } from 'react';
import { IoTicketOutline, IoWalletOutline, IoPeopleOutline, IoBusOutline, IoRefreshOutline } from 'react-icons/io5';
import { useApi } from '../../hooks/useApi.js';
import PageLoader from '../../components/common/Spinner.jsx';
import StatCard from '../../components/cards/StatCard.jsx';
import BookingsTable from '../../components/dashboard/BookingsTable.jsx';
import { RevenueChart, BookingsChart, StatusChart } from '../../components/charts/DashboardCharts.jsx';
import { money } from '../../utils/format.js';

export default function AdminDashboard() {
  const { data, loading, refresh } = useApi('/admin/dashboard');
  const [refreshing, setRefreshing] = useState(false);

  if (loading) return <PageLoader label="Loading dashboard…" />;
  const stats = data?.overview || {};

  const doRefresh = async () => { setRefreshing(true); await refresh(); setRefreshing(false); };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-ink-900">Good to see you, Admin 👋</h2>
          <p className="mt-1 text-sm text-ink-500">Here's what's happening across Smart Ride today.</p>
        </div>
        <button type="button" onClick={doRefresh} className="btn-secondary"><IoRefreshOutline className={refreshing ? 'animate-spin' : ''} /> Refresh</button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Net revenue" value={money(stats.revenue)} hint={`${money(stats.refunds)} refunded`} icon={IoWalletOutline} />
        <StatCard label="Total bookings" value={stats.bookings || 0} hint={`${stats.confirmedBookings || 0} confirmed`} icon={IoTicketOutline} tone="emerald" />
        <StatCard label="Customers" value={stats.customers || 0} hint={`${stats.operators || 0} operators onboard`} icon={IoPeopleOutline} tone="sky" />
        <StatCard label="Active buses" value={stats.buses || 0} hint={`${stats.rides || 0} scheduled rides`} icon={IoBusOutline} tone="amber" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <RevenueChart data={data?.revenueTrend} />
        <StatusChart data={data?.statusBreakdown} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_1.4fr]">
        <div className="card p-5">
          <h3 className="text-sm font-bold text-ink-900">Top routes</h3>
          <div className="mt-4 space-y-3">
            {(data?.topRoutes || []).map((route, index) => (
              <div key={route.route} className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-xs font-bold text-brand-700">{index + 1}</span>
                <span className="flex-1 text-sm font-medium text-ink-700">{route.route}</span>
                <div className="h-1.5 w-20 overflow-hidden rounded-full bg-ink-100"><div className="h-full rounded-full bg-brand-500" style={{ width: `${Math.min(100, route.count * 20)}%` }} /></div>
                <span className="w-8 text-right text-xs font-bold text-ink-700">{route.count}</span>
              </div>
            ))}
            {!data?.topRoutes?.length && <p className="text-sm text-ink-400">No routes booked yet.</p>}
          </div>
        </div>
        <BookingsChart data={data?.bookingTrend} />
      </div>

      <div className="card p-5">
        <div className="mb-4 flex items-center justify-between"><h3 className="text-sm font-bold text-ink-900">Recent bookings</h3></div>
        <BookingsTable bookings={data?.recentBookings || []} showUser />
      </div>
    </div>
  );
}
