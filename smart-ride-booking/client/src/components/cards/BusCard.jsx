import { Link } from 'react-router-dom';
import { IoStar, IoWifi, IoFlash, IoWater, IoSpeedometerOutline } from 'react-icons/io5';
import { money, formatTime, formatDate, duration } from '../../utils/format.js';

export default function BusCard({ result }) {
  const { bus, departure, arrival, from, to, availability } = result;
  const price = availability?.seats?.length ? Math.min(...availability.seats.map((seat) => seat.price)) : result.price;

  return (
    <article className="card group p-5 transition hover:-translate-y-0.5 hover:shadow-soft">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-base font-bold text-ink-900">{bus?.name || 'Smart Ride Express'}</h3>
            <span className="chip">{bus?.busType || 'AC Seater'}</span>
            {bus?.rating?.average >= 4.5 && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600"><IoStar /> {bus.rating.average}</span>
            )}
          </div>

          <div className="mt-5 flex items-start gap-4">
            <div className="min-w-0">
              <p className="text-lg font-bold text-ink-900">{formatTime(departure)}</p>
              <p className="truncate text-sm font-medium text-ink-600">{from}</p>
              <p className="text-[11px] text-ink-400">{formatDate(departure, 'dd MMM')}</p>
            </div>
            <div className="flex flex-1 flex-col items-center pt-1">
              <span className="text-[11px] font-medium text-ink-400">{duration(result.durationMinutes)}</span>
              <div className="my-1 flex w-full items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                <span className="h-px flex-1 bg-ink-200" />
                <IoSpeedometerOutline className="text-ink-400" />
                <span className="h-px flex-1 bg-ink-200" />
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              </div>
              <span className="text-[10px] text-ink-400">{result.stops?.length || 2} stops</span>
            </div>
            <div className="min-w-0 text-right">
              <p className="text-lg font-bold text-ink-900">{formatTime(arrival)}</p>
              <p className="truncate text-sm font-medium text-ink-600">{to}</p>
              <p className="text-[11px] text-ink-400">{formatDate(arrival, 'dd MMM')}</p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3 text-[11px] font-medium text-ink-500">
            {(bus?.amenities || []).slice(0, 4).map((amenity) => (
              <span key={amenity} className="flex items-center gap-1 rounded-md bg-ink-50 px-2 py-1">
                {amenity.toLowerCase().includes('wifi') ? <IoWifi /> : amenity.toLowerCase().includes('charg') ? <IoFlash /> : <IoWater />}
                {amenity}
              </span>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-4 border-t border-ink-100 pt-4 lg:w-48 lg:flex-col lg:items-end lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
          <div className="text-left lg:text-right">
            <p className="text-xs text-ink-400">Starts from</p>
            <p className="text-2xl font-extrabold text-ink-900">{money(price)}</p>
            <p className={`mt-0.5 text-xs font-semibold ${availability?.available > 5 ? 'text-emerald-600' : 'text-amber-600'}`}>
              {availability?.available || 0} seats left
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <Link to={`/buses/${bus?._id}?ride=${result._id}`} className="btn-secondary !px-4 !py-2">Details</Link>
            <Link to={`/seats/${result._id}`} className="btn-primary !px-4 !py-2">Select seats</Link>
          </div>
        </div>
      </div>
    </article>
  );
}
