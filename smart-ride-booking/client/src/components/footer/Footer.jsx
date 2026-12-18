import { Link } from 'react-router-dom';
import { IoCarSport, IoCall, IoMail, IoLocationSharp } from 'react-icons/io5';

const columns = [
  {
    title: 'Explore',
    links: [['Buses', '/search?type=buses'], ['Rides', '/search?type=rides'], ['Popular routes', '/routes'], ['My bookings', '/bookings']],
  },
  {
    title: 'Company',
    links: [['About us', '/about'], ['Become an operator', '/register?role=operator'], ['Help centre', '/help'], ['Contact', '/help']],
  },
];

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-ink-200 bg-white">
      <div className="container-x grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-accent text-white"><IoCarSport className="text-xl" /></span>
            <span className="text-lg font-extrabold text-ink-900">Smart<span className="text-brand-600">Ride</span></span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-6 text-ink-500">
            India's smarter way to travel. Compare fares, pick your seat and travel with confidence — all in one place.
          </p>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <h4 className="text-sm font-bold text-ink-900">{column.title}</h4>
            <ul className="mt-4 space-y-2.5">
              {column.links.map(([label, to]) => (
                <li key={label}><Link to={to} className="text-sm text-ink-500 transition hover:text-brand-600">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <h4 className="text-sm font-bold text-ink-900">Support</h4>
          <ul className="mt-4 space-y-3 text-sm text-ink-500">
            <li className="flex items-start gap-2.5"><IoCall className="mt-0.5 text-brand-600" /> 1800-123-4567</li>
            <li className="flex items-start gap-2.5"><IoMail className="mt-0.5 text-brand-600" /> support@smartride.test</li>
            <li className="flex items-start gap-2.5"><IoLocationSharp className="mt-0.5 text-brand-600" /> Chennai, India</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-100 py-5">
        <div className="container-x flex flex-col items-center justify-between gap-2 text-xs text-ink-400 sm:flex-row">
          <p>© {new Date().getFullYear()} Smart Ride. All rights reserved.</p>
          <p>Built for safer, simpler journeys.</p>
        </div>
      </div>
    </footer>
  );
}
