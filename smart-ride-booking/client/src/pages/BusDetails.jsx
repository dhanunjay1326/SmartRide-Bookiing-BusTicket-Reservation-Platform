import { Link, useParams } from 'react-router-dom';
import {
  IoStar, IoWifi, IoFlash, IoWater, IoSpeedometerOutline, IoLocationSharp,
  IoArrowForward, IoBusOutline, IoShieldCheckmarkOutline,
} from 'react-icons/io5';
import { useApi } from '../hooks/useApi.js';
import { PageLoader } from '../components/common/Spinner.jsx';
import { money, formatTime, formatDate, duration } from '../utils/format.js';
import Avatar from '../components/common/Avatar.jsx';

export default function BusDetails() {
  const { id } = useParams();
  const { data, loading, error } = useApi(`/buses/${id}`);

  if (loading) return <PageLoader label="Loading bus details…" />;
  if (error) return <div className="container-x py-16 text-center text-rose-600">{error.message}</div>;
  const { bus, schedule } = data;

  return (
    <div className="bg-ink-50 py-8">
      <div className="container-x">
        <nav className="mb-5 text-xs text-ink-500">
          <Link to="/" className="hover:text-brand-600">Home</Link> / <Link to="/search?type=buses" className="hover:text-brand-600">Buses</Link> / <span className="font-semibold text-ink-700">{bus.name}</span>
        </nav>

        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-6">
            <div className="card overflow-hidden">
              <div className="relative h-40 bg-gradient-to-br from-brand-600 via-indigo-600 to-accent">
                <div className="absolute inset-0 grid-pattern opacity-40" />
                <span className="absolute left-6 top-6 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold text-white backdrop-blur">{bus.busType}</span>
                <IoBusOutline className="absolute bottom-4 right-8 text-7xl text-white/25" />
              </div>
              <div className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-extrabold text-ink-900">{bus.name}</h1>
                    <p className="mt-1 text-sm text-ink-500">{bus.registrationNumber} · Operated by {bus.operator?.name || 'Smart Ride'}</p>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm font-bold text-amber-700"><IoStar /> {bus.rating?.average} <span className="text-xs font-medium text-amber-600">({bus.rating?.count} ratings)</span></div>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-3">
                  {[
                    ['From', bus.route.from], ['To', bus.route.to], ['Distance', `${bus.route.distanceKm} km`],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-xl bg-ink-50 p-4">
                      <p className="text-[11px] font-semibold uppercase text-ink-400">{label}</p>
                      <p className="mt-1 font-bold text-ink-900">{value}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-6">
                  <p className="label">Amenities</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {(bus.amenities || []).map((amenity) => (
                      <span key={amenity} className="flex items-center gap-1.5 rounded-lg border border-ink-200 bg-white px-3 py-2 text-xs font-semibold text-ink-600">
                        {amenity.toLowerCase().includes('wifi') ? <IoWifi /> : amenity.toLowerCase().includes('charg') ? <IoFlash /> : amenity.toLowerCase().includes('water') ? <IoWater /> : <IoSpeedometerOutline />}
                        {amenity}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="card p-6">
              <h2 className="text-lg font-bold text-ink-900">Route & stops</h2>
              <div className="mt-5 space-y-0">
                {(bus.stops || []).map((stop, index) => (
                  <div key={`${stop.name}-${index}`} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <span className={`h-3 w-3 rounded-full ${index === 0 ? 'bg-brand-600' : index === bus.stops.length - 1 ? 'bg-accent' : 'bg-ink-300'}`} />
                      {index < bus.stops.length - 1 && <span className="h-12 w-px bg-ink-200" />}
                    </div>
                    <div className="-mt-1 pb-4">
                      <p className="text-sm font-bold text-ink-900">{stop.name}</p>
                      <p className="text-xs text-ink-500">{stop.arrival || '—'} · {stop.distanceKm} km</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="mb-4 text-lg font-bold text-ink-900">Available schedules</h2>
              {schedule.length === 0 && <p className="card p-6 text-sm text-ink-500">No upcoming rides on this route right now.</p>}
              <div className="space-y-3">
                {schedule.map((ride) => (
                  <div key={ride._id} className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-bold text-ink-900">{formatDate(ride.departure, 'EEE, dd MMM')}</p>
                      <p className="mt-1 text-xs text-ink-500">{formatTime(ride.departure)} → {formatTime(ride.arrival)} · {duration(ride.durationMinutes)}</p>
                      <p className={`mt-1 text-xs font-semibold ${ride.availability?.available > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {ride.availability?.available || 0} seats available
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right"><p className="text-lg font-extrabold text-ink-900">{money(ride.price)}</p><p className="text-[11px] text-ink-400">per seat</p></div>
                      <Link to={`/seats/${ride._id}`} className="btn-primary">Select seats <IoArrowForward /></Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="space-y-5">
            <div className="card p-5">
              <p className="label">Starting from</p>
              <p className="mt-1 text-3xl font-extrabold text-brand-700">{money(bus.basePrice)}</p>
              <p className="mt-1 text-xs text-ink-500">per seat · taxes included at checkout</p>
              <Link to={`/seats/${schedule[0]?._id || ''}`} className="btn-primary mt-5 w-full">Book this bus <IoArrowForward /></Link>
            </div>
            <div className="card p-5">
              <h3 className="text-sm font-bold text-ink-900">Operator</h3>
              <div className="mt-4 flex items-center gap-3">
                <Avatar name={bus.operator?.name} size="md" />
                <div><p className="text-sm font-bold text-ink-900">{bus.operator?.name}</p><p className="text-xs text-ink-500">Verified partner</p></div>
              </div>
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-xs font-semibold text-emerald-700"><IoShieldCheckmarkOutline /> Safe & verified service</div>
            </div>
            <div className="card p-5">
              <h3 className="text-sm font-bold text-ink-900">Good to know</h3>
              <ul className="mt-3 space-y-2 text-xs leading-5 text-ink-500">
                <li className="flex gap-2"><IoLocationSharp className="shrink-0 text-brand-500" /> Arrive 15 minutes before departure.</li>
                <li className="flex gap-2"><IoShieldCheckmarkOutline className="shrink-0 text-brand-500" /> Carry a valid photo ID.</li>
                <li className="flex gap-2"><IoWifi className="shrink-0 text-brand-500" /> Free cancellation up to 24 hours before travel.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
