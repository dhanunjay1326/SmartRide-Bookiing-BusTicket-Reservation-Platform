import { useState } from 'react';
import { Link } from 'react-router-dom';
import { IoArrowForward, IoBusOutline } from 'react-icons/io5';
import { useApi } from '../hooks/useApi.js';
import { useDebounce } from '../hooks/useDebounce.js';
import { CITIES } from '../utils/constants.js';
import { money } from '../utils/format.js';

export default function Routes() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const debouncedFrom = useDebounce(from);
  const debouncedTo = useDebounce(to);
  const { data: routes, loading } = useApi('/buses/popular', { deps: [debouncedFrom, debouncedTo] });

  const filtered = (routes || []).filter((route) =>
    route.from.toLowerCase().includes(debouncedFrom.toLowerCase()) &&
    route.to.toLowerCase().includes(debouncedTo.toLowerCase()));

  return (
    <div className="bg-ink-50 py-10">
      <div className="container-x">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Explore India</p>
          <h1 className="section-title mt-2">Popular bus routes</h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-ink-500">Pick a route to see schedules, compare fares and reserve your seat.</p>
        </div>

        <div className="mx-auto mt-8 grid max-w-2xl gap-3 sm:grid-cols-2">
          <div className="relative"><IoBusOutline className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-600" /><input list="cities" value={from} onChange={(event) => setFrom(event.target.value)} placeholder="From city" className="input !pl-10" /></div>
          <div className="relative"><IoBusOutline className="absolute left-3.5 top-1/2 -translate-y-1/2 text-accent" /><input list="cities" value={to} onChange={(event) => setTo(event.target.value)} placeholder="To city" className="input !pl-10" /></div>
          <datalist id="cities">{CITIES.map((city) => <option key={city} value={city} />)}</datalist>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {loading && [1, 2, 3, 4].map((item) => <div key={item} className="skeleton h-40 rounded-2xl" />)}
          {!loading && filtered.map((route, index) => (
            <Link key={`${route.from}-${route.to}`} to={`/search?type=buses&from=${encodeURIComponent(route.from)}&to=${encodeURIComponent(route.to)}`} className="card group overflow-hidden transition hover:-translate-y-1 hover:shadow-soft">
              <div className={`h-20 bg-gradient-to-br ${['from-indigo-500 to-purple-600', 'from-teal-500 to-emerald-600', 'from-sky-500 to-indigo-600', 'from-amber-500 to-rose-500'][index % 4]}`}>
                <div className="h-full w-full grid-pattern opacity-40" />
              </div>
              <div className="p-5">
                <p className="font-bold text-ink-900">{route.from} → {route.to}</p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-ink-500">From <strong className="text-ink-800">{money(route.minPrice)}</strong></span>
                  <span className="text-brand-600 transition group-hover:translate-x-1"><IoArrowForward /></span>
                </div>
              </div>
            </Link>
          ))}
        </div>
        {!loading && filtered.length === 0 && <p className="mt-10 text-center text-sm text-ink-500">No routes match your search. Try different cities.</p>}
      </div>
    </div>
  );
}
