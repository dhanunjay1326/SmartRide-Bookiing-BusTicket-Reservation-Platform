import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { IoMenu, IoClose, IoCarSport, IoChevronDown, IoLogOut, IoPersonOutline, IoSettingsOutline } from 'react-icons/io5';
import { useAuth } from '../../context/AuthContext.jsx';
import Avatar from '../common/Avatar.jsx';

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-accent text-white shadow-lg shadow-brand-600/25">
        <IoCarSport className="text-xl" />
      </span>
      <span className="text-lg font-extrabold tracking-tight text-ink-900">
        Smart<span className="text-brand-600">Ride</span>
      </span>
    </Link>
  );
}

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-semibold transition ${isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-600 hover:bg-ink-100 hover:text-ink-900'}`;

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => { setOpen(false); setMenu(false); }, [location.pathname]);

  const dashboardPath = user?.role === 'admin' ? '/admin' : user?.role === 'operator' ? '/operator' : '/bookings';

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-ink-200/80 bg-white/95 backdrop-blur">
      <nav className="container-x flex h-16 items-center justify-between gap-4">
        <Logo />

        <div className="hidden items-center gap-1 lg:flex">
          <NavLink to="/" end className={linkClass}>Home</NavLink>
          <NavLink to="/search?type=buses" className={linkClass}>Buses</NavLink>
          <NavLink to="/search?type=rides" className={linkClass}>Rides</NavLink>
          <NavLink to="/routes" className={linkClass}>Routes</NavLink>
          {user?.role === 'customer' && <NavLink to="/bookings" className={linkClass}>My Bookings</NavLink>}
          {(user?.role === 'admin' || user?.role === 'operator') && (
            <NavLink to={dashboardPath} className={linkClass}>Dashboard</NavLink>
          )}
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          {isAuthenticated ? (
            <div className="relative">
              <button type="button" onClick={() => setMenu((value) => !value)} className="flex items-center gap-2 rounded-xl border border-ink-200 bg-white px-2 py-1.5 hover:border-brand-300">
                <Avatar name={user.name} src={user.avatar} size="sm" />
                <span className="max-w-28 truncate text-sm font-semibold text-ink-800">{user.name.split(' ')[0]}</span>
                <IoChevronDown className="text-ink-400" />
              </button>
              {menu && (
                <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-ink-200 bg-white py-1 shadow-soft">
                  <div className="border-b border-ink-100 px-4 py-3">
                    <p className="truncate text-sm font-bold text-ink-900">{user.name}</p>
                    <p className="truncate text-xs text-ink-500">{user.email}</p>
                  </div>
                  <Link to="/profile" className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink-700 hover:bg-ink-50"><IoPersonOutline /> My Profile</Link>
                  <Link to={dashboardPath} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink-700 hover:bg-ink-50"><IoSettingsOutline /> {user.role === 'customer' ? 'My Bookings' : 'Dashboard'}</Link>
                  <button type="button" onClick={handleLogout} className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-rose-600 hover:bg-rose-50"><IoLogOut /> Log out</button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">Log in</Link>
              <Link to="/register" className="btn-primary">Sign up</Link>
            </>
          )}
        </div>

        <button type="button" className="rounded-lg p-2 text-ink-700 lg:hidden" onClick={() => setOpen((value) => !value)} aria-label="Toggle menu">
          {open ? <IoClose className="text-2xl" /> : <IoMenu className="text-2xl" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-ink-100 bg-white px-4 py-3 lg:hidden">
          <div className="flex flex-col gap-1">
            <NavLink to="/" end className={linkClass}>Home</NavLink>
            <NavLink to="/search?type=buses" className={linkClass}>Buses</NavLink>
            <NavLink to="/search?type=rides" className={linkClass}>Rides</NavLink>
            <NavLink to="/routes" className={linkClass}>Routes</NavLink>
            {user?.role === 'customer' && <NavLink to="/bookings" className={linkClass}>My Bookings</NavLink>}
            {(user?.role === 'admin' || user?.role === 'operator') && <NavLink to={dashboardPath} className={linkClass}>Dashboard</NavLink>}
            <div className="my-2 border-t border-ink-100" />
            {isAuthenticated ? (
              <>
                <Link to="/profile" className={linkClass}>My Profile</Link>
                <button type="button" onClick={handleLogout} className="rounded-lg px-3 py-2 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50">Log out</button>
              </>
            ) : (
              <div className="flex gap-2 pt-1">
                <Link to="/login" className="btn-secondary flex-1">Log in</Link>
                <Link to="/register" className="btn-primary flex-1">Sign up</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
