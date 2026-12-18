import { Link } from 'react-router-dom';
import {
  IoCarSport, IoSearchOutline, IoGridOutline, IoWalletOutline, IoReceiptOutline,
  IoShieldCheckmarkOutline, IoArrowForward, IoBusOutline, IoStar, IoTicketOutline, IoCheckmarkCircle,
} from 'react-icons/io5';
import SearchForm from '../components/forms/SearchForm.jsx';
import RideCard from '../components/cards/RideCard.jsx';
import { useApi } from '../hooks/useApi.js';
import { money } from '../utils/format.js';

const features = [
  { icon: IoSearchOutline, title: 'Search & compare', text: 'Find every bus and ride on your route and compare fares instantly.' },
  { icon: IoGridOutline, title: 'Pick your seat', text: 'See live seat availability and choose exactly where you want to sit.' },
  { icon: IoWalletOutline, title: 'Secure payments', text: 'Pay with cards, UPI or net banking through our encrypted gateway.' },
  { icon: IoReceiptOutline, title: 'Instant e-tickets', text: 'Get a digital ticket and booking confirmation the moment you pay.' },
];

const steps = [
  ['01', 'Search your route', 'Tell us where and when you want to travel.'],
  ['02', 'Compare & choose', 'Check timings, amenities, fares and live seats.'],
  ['03', 'Book & pay', 'Reserve seats and complete a secure payment.'],
  ['04', 'Travel stress-free', 'Download your ticket and track your booking.'],
];

export default function Home() {
  const { data: routes } = useApi('/buses/popular');
  const { data: stats } = useApi('/buses/stats');
  const { data: rides, loading } = useApi('/rides/upcoming?limit=3');

  return (
    <div>
      <section className="hero-glow relative overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-60" />
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-accent/20 blur-3xl" />
        <div className="container-x relative py-16 sm:py-20 lg:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white/80 backdrop-blur">
              <IoShieldCheckmarkOutline className="text-accent" /> Trusted by 1,200+ travellers every day
            </span>
            <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Your journey, <span className="bg-gradient-to-r from-brand-300 to-accent bg-clip-text text-transparent">smarter</span> from the start.
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-white/70 sm:text-lg">
              Search buses and rides, compare prices, see seats in real time and book your ticket in under two minutes.
            </p>
          </div>
          <div className="mx-auto mt-10 max-w-5xl">
            <SearchForm />
          </div>
          <div className="mx-auto mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs font-medium text-white/60">
            <span className="flex items-center gap-2"><IoCheckmarkCircle /> No booking fees</span>
            <span className="flex items-center gap-2"><IoCheckmarkCircle /> Free cancellation options</span>
            <span className="flex items-center gap-2"><IoCheckmarkCircle /> 24×7 customer support</span>
          </div>
        </div>
      </section>

      <section className="container-x -mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ['Buses available', stats?.buses || '—', IoBusOutline],
          ['Daily rides', stats?.rides || '—', IoCarSport],
          ['Happy travellers', (stats?.happyTravellers || 0).toLocaleString('en-IN'), IoTicketOutline],
          ['Operators', stats?.operators || '—', IoStar],
        ].map(([label, value, Icon]) => (
          <div key={label} className="card relative z-10 flex items-center gap-3 p-4 sm:p-5">
            <span className="hidden h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600 sm:flex"><Icon /></span>
            <div>
              <p className="text-xl font-extrabold text-ink-900 sm:text-2xl">{value}</p>
              <p className="text-[11px] font-medium text-ink-500 sm:text-xs">{label}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="container-x py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Popular routes</p>
            <h2 className="section-title mt-2">Where are you heading next?</h2>
          </div>
          <Link to="/routes" className="flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline">All routes <IoArrowForward /></Link>
        </div>
        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(routes || []).map((route, index) => (
            <Link
              key={`${route.from}-${route.to}`}
              to={`/search?type=buses&from=${encodeURIComponent(route.from)}&to=${encodeURIComponent(route.to)}`}
              className="group card overflow-hidden transition hover:-translate-y-1 hover:shadow-soft"
            >
              <div className={`relative h-24 bg-gradient-to-br ${['from-indigo-500 to-purple-600', 'from-teal-500 to-emerald-600', 'from-sky-500 to-indigo-600', 'from-amber-500 to-rose-500'][index % 4]}`}>
                <div className="absolute inset-0 grid-pattern opacity-40" />
                <span className="absolute bottom-3 right-3 rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">{route.buses} buses</span>
              </div>
              <div className="p-4">
                <p className="font-bold text-ink-900">{route.from} <span className="text-brand-600">→</span> {route.to}</p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs text-ink-500">From <strong className="text-ink-800">{money(route.minPrice)}</strong></span>
                  <span className="text-brand-600 transition group-hover:translate-x-1"><IoArrowForward /></span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-x py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Leaving soon</p>
            <h2 className="section-title mt-2">Upcoming rides</h2>
          </div>
          <Link to="/search?type=rides" className="flex items-center gap-1 text-sm font-semibold text-brand-600 hover:underline">View all <IoArrowForward /></Link>
        </div>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {loading && [1, 2, 3].map((item) => <div key={item} className="skeleton h-44" />)}
          {!loading && (rides || []).map((ride) => <RideCard key={ride._id} ride={ride} />)}
        </div>
      </section>

      <section className="container-x py-16">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Why Smart Ride</p>
          <h2 className="section-title mt-2">Everything you need for a smooth trip</h2>
        </div>
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="card p-6 transition hover:shadow-soft">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-2xl text-brand-600"><Icon /></span>
              <h3 className="mt-4 font-bold text-ink-900">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-ink-500">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="container-x">
          <div className="text-center"><p className="text-xs font-bold uppercase tracking-widest text-brand-600">How it works</p><h2 className="section-title mt-2">Book in four simple steps</h2></div>
          <div className="mt-10 grid gap-6 md:grid-cols-4">
            {steps.map(([number, title, text]) => (
              <div key={number} className="relative">
                <span className="text-4xl font-extrabold text-brand-100">{number}</span>
                <h3 className="mt-1 font-bold text-ink-900">{title}</h3>
                <p className="mt-1.5 text-sm text-ink-500">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-16">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-accent px-6 py-14 text-center sm:px-12">
          <div className="absolute inset-0 grid-pattern opacity-30" />
          <div className="relative">
            <h2 className="text-3xl font-extrabold text-white sm:text-4xl">Ready to hit the road?</h2>
            <p className="mx-auto mt-3 max-w-xl text-white/80">Find your next ride and enjoy a booking experience that just works.</p>
            <Link to="/search?type=buses" className="btn bg-white !mt-7 !px-6 !py-3 text-brand-700 hover:bg-brand-50">Find a bus <IoArrowForward /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
