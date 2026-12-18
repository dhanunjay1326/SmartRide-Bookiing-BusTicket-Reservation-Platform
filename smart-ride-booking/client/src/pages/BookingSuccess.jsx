import { Link, useParams } from 'react-router-dom';
import { IoCheckmarkCircle, IoDownloadOutline, IoTicketOutline, IoMailOutline } from 'react-icons/io5';
import { useApi } from '../hooks/useApi.js';
import PageLoader from '../components/common/Spinner.jsx';
import Stepper from '../components/common/Stepper.jsx';
import { money, formatDateTime } from '../utils/format.js';
import { downloadFile } from '../api/client.js';

export default function BookingSuccess() {
  const { id } = useParams();
  const { data: booking, loading } = useApi(`/bookings/${id}`);

  if (loading) return <PageLoader label="Fetching your ticket…" />;

  return (
    <div className="bg-ink-50 py-10">
      <div className="container-x max-w-3xl">
        <div className="mb-6"><Stepper steps={['Select seats', 'Passenger details', 'Payment', 'Confirmation']} current={3} /></div>

        <div className="card overflow-hidden text-center">
          <div className="bg-gradient-to-br from-emerald-500 to-teal-600 px-6 py-10 text-white">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/20 text-4xl"><IoCheckmarkCircle /></span>
            <h1 className="mt-4 text-2xl font-extrabold sm:text-3xl">Booking confirmed!</h1>
            <p className="mt-2 text-sm text-white/80">Your seat is reserved and your e-ticket is ready.</p>
          </div>
          <div className="p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Booking ID</p>
            <p className="mt-1 text-2xl font-extrabold tracking-wide text-ink-900">{booking?.bookingId}</p>

            <div className="mt-7 grid gap-3 text-left sm:grid-cols-2">
              {[
                ['Route', `${booking?.from} → ${booking?.to}`],
                ['Travel date', formatDateTime(booking?.travelDate)],
                ['Seats', booking?.seats?.map((seat) => seat.number).join(', ')],
                ['Passengers', booking?.passengers?.map((passenger) => passenger.name).join(', ')],
                ['Boarding', booking?.boardingPoint],
                ['Amount paid', money(booking?.totalAmount)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-ink-50 p-4">
                  <p className="text-[11px] font-semibold uppercase text-ink-400">{label}</p>
                  <p className="mt-1 truncate text-sm font-bold text-ink-900">{value || '—'}</p>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button type="button" onClick={() => downloadFile(`/bookings/${id}/ticket`, `${booking?.bookingId}.pdf`)} className="btn-primary !py-3">
                <IoDownloadOutline /> Download e-ticket
              </button>
              <Link to={`/bookings/${id}`} className="btn-secondary !py-3"><IoTicketOutline /> View booking details</Link>
            </div>
            <p className="mt-6 flex items-center justify-center gap-2 text-xs text-ink-500"><IoMailOutline /> A confirmation has been sent to your email address.</p>
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link to="/" className="text-sm font-semibold text-brand-600 hover:underline">Back to home</Link>
          <span className="mx-3 text-ink-300">·</span>
          <Link to="/bookings" className="text-sm font-semibold text-brand-600 hover:underline">All my bookings</Link>
        </div>
      </div>
    </div>
  );
}
