import { IoTicketOutline, IoWalletOutline, IoBusOutline, IoPeopleOutline, IoAdd } from 'react-icons/io5';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useApi } from '../../hooks/useApi.js';
import PageLoader from '../../components/common/Spinner.jsx';
import StatCard from '../../components/cards/StatCard.jsx';
import Badge from '../../components/common/Badge.jsx';
import { RevenueChart, BookingsChart, StatusChart } from '../../components/charts/DashboardCharts.jsx';
import { money, formatDateTime } from '../../utils/format.js';

export default function OperatorDashboard() {
  const { user } = useAuth();
  const { data, loading } = useApi('/operator/dashboard');

  if (loading) return <PageLoader label="Loading your dashboard…" />;
  const stats = data?.overview || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-ink-900">Hello, {user?.name?.split(' ')[0]} 👋</h2>
          <p className="mt-1 text-sm text-ink-500">Here's how your transport business is performing.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/operator/buses" className="btn-secondary"><IoBusOutline /> My buses</Link>
          <Link to="/operator/rides" className="btn-primary"><IoAdd /> New schedule</Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Earnings" value={money(stats.revenue)} hint="From all bookings" icon={IoWalletOutline} />
        <StatCard label="Bookings" value={stats.bookings || 0} hint={`${stats.confirmedBookings || 0} confirmed`} icon={IoTicketOutline} tone="emerald" />
        <StatCard label="Passengers" value={stats.passengers || 0} hint={`${stats.uniqueCustomers || 0} unique customers`} icon={IoPeopleOutline} tone="sky" />
        <StatCard label="Fleet" value={stats.buses || 0} hint={`${stats.rides || 0} active schedules`} icon={IoBusOutline} tone="amber" />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <RevenueChart data={data?.revenueTrend} />
        <StatusChart data={data?.statusBreakdown} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
        <div className="card p-5">
          <h3 className="text-sm font-bold text-ink-900">Upcoming rides</h3>
          <div className="mt-4 space-y-3">
            {(data?.upcomingRides || []).map((ride) => (
              <div key={ride._id} className="flex items-center justify-between gap-3 rounded-xl border border-ink-100 p-3">
                <div><p className="text-sm font-bold text-ink-900">{ride.from} → {ride.to}</p><p className="text-xs text-ink-500">{formatDateTime(ride.departure)}</p></div>
                <div className="text-right"><p className="text-xs font-bold text-ink-800">{ride.bookedSeats}/{ride.totalSeats} seats</p><Badge status={ride.status} /></div>
              </div>
            ))}
            {!data?.upcomingRides?.length && <p className="text-sm text-ink-400">No upcoming rides scheduled.</p>}
          </div>
        </div>
        <div className="card p-5">
          <h3 className="text-sm font-bold text-ink-900">Top performing buses</h3>
          <div className="mt-4 space-y-3">
            {(data?.topBuses || []).map((bus, index) => (
              <div key={bus.registrationNumber} className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-xs font-bold text-brand-700">{index + 1}</span>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-ink-800">{bus.name}</p><p className="text-[11px] text-ink-400">{bus.registrationNumber}</p></div>
                <div className="text-right"><p className="text-sm font-bold text-ink-900">{bus.bookings}</p><p className="text-[11px] text-ink-400">{money(bus.revenue)}</p></div>
              </div>
            ))}
            {!data?.topBuses?.length && <p className="text-sm text-ink-400">Add buses to start seeing performance.</p>}
          </div>
        </div>
      </div>

      <BookingsChart data={data?.bookingTrend} />
    </div>
  );
}
