import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  IoGridOutline, IoBusOutline, IoTicketOutline, IoPeopleOutline, IoWalletOutline,
  IoCalendarOutline, IoStatsChartOutline, IoMenu, IoClose, IoLogOut, IoPersonOutline,
} from 'react-icons/io5';
import { useAuth } from '../../context/AuthContext.jsx';
import Avatar from '../common/Avatar.jsx';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Overview', icon: IoGridOutline, end: true },
  { to: '/admin/bookings', label: 'Bookings', icon: IoTicketOutline },
  { to: '/admin/buses', label: 'Buses', icon: IoBusOutline },
  { to: '/admin/operators', label: 'Operators', icon: IoPeopleOutline },
  { to: '/admin/customers', label: 'Customers', icon: IoPersonOutline },
  { to: '/admin/payments', label: 'Payments', icon: IoWalletOutline },
];

const OPERATOR_LINKS = [
  { to: '/operator', label: 'Overview', icon: IoGridOutline, end: true },
  { to: '/operator/bookings', label: 'Bookings', icon: IoTicketOutline },
  { to: '/operator/buses', label: 'My Buses', icon: IoBusOutline },
  { to: '/operator/rides', label: 'Schedules', icon: IoCalendarOutline },
  { to: '/operator/earnings', label: 'Earnings', icon: IoStatsChartOutline },
];

const titles = {
  '/admin': 'Admin overview', '/operator': 'Operator overview',
};

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin';
  const links = isAdmin ? ADMIN_LINKS : OPERATOR_LINKS;
  const section = links.find((link) => link.to === location.pathname)?.label
    || titles[location.pathname]
    || links.find((link) => location.pathname.startsWith(`${link.to}/`))?.label
    || 'Dashboard';

  const handleLogout = async () => { await logout(); navigate('/login'); };

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2.5 border-b border-white/10 px-6">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-accent text-white"><IoBusOutline /></span>
        <span className="text-base font-extrabold text-white">Smart<span className="text-brand-300">Ride</span></span>
      </div>
      <div className="px-4 py-5">
        <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-white/40">{isAdmin ? 'Administration' : 'Operator console'}</p>
        <nav className="space-y-1">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setOpen(false)}
              className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${isActive ? 'bg-brand-600 text-white shadow-lg shadow-brand-900/30' : 'text-white/65 hover:bg-white/10 hover:text-white'}`}
            >
              <Icon className="text-lg" /> {label}
            </NavLink>
          ))}
        </nav>
      </div>
      <div className="mt-auto border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/5 p-3">
          <Avatar name={user?.name} src={user?.avatar} size="sm" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
            <p className="truncate text-[11px] capitalize text-white/50">{user?.role}</p>
          </div>
        </div>
        <button type="button" onClick={handleLogout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-rose-300 hover:bg-rose-500/10">
          <IoLogOut className="text-lg" /> Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ink-50">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-ink-900 lg:block">{sidebar}</aside>
      {open && <div className="fixed inset-0 z-40 bg-ink-900/50 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-ink-900 transition-transform lg:hidden ${open ? 'translate-x-0' : '-translate-x-full'}`}>{sidebar}</aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-ink-200 bg-white/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button type="button" className="rounded-lg p-2 text-ink-600 lg:hidden" onClick={() => setOpen(true)}><IoMenu className="text-xl" /></button>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-400">{isAdmin ? 'Admin panel' : 'Operator panel'}</p>
              <h1 className="text-base font-bold text-ink-900 sm:text-lg">{section}</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 sm:inline">● All systems live</span>
            <Avatar name={user?.name} src={user?.avatar} size="sm" />
          </div>
        </header>
        <main className="p-4 sm:p-6 lg:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
