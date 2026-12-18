import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { IoArrowBack, IoArrowForward, IoLocationSharp, IoTimeOutline } from 'react-icons/io5';
import { useApi } from '../hooks/useApi.js';
import { useSocket } from '../context/SocketContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import api from '../api/client.js';
import PageLoader from '../components/common/Spinner.jsx';
import SeatMap from '../components/booking/SeatMap.jsx';
import FareSummary from '../components/booking/FareSummary.jsx';
import Stepper from '../components/common/Stepper.jsx';
import { money, formatDateTime, duration, formatDate } from '../utils/format.js';

export default function SeatSelection() {
  const { rideId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { subscribeRide } = useSocket();
  const { data, loading, error } = useApi(`/rides/${rideId}`);
  const [selected, setSelected] = useState([]);
  const [availability, setAvailability] = useState(null);
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const proceeding = useRef(false);
  const selectedRef = useRef([]);
  selectedRef.current = selected;

  useEffect(() => { if (data?.availability) setAvailability(data.availability); }, [data]);

  useEffect(() => subscribeRide(rideId, (update) => setAvailability(update)), [rideId, subscribeRide]);

  useEffect(() => () => {
    const held = selectedRef.current;
    if (proceeding.current || !held.length) return;
    api.delete('/bookings/locks', { data: { rideId, seats: held } }).catch(() => {});
  }, [rideId]);

  if (loading) return <PageLoader label="Loading seats…" />;
  if (error) return <div className="container-x py-16 text-center text-rose-600">{error.message}</div>;

  const { ride } = data;
  const seats = availability?.seats || ride.seats || [];
  const chosen = selected.map((number) => seats.find((seat) => seat.number === number)).filter(Boolean);
  const subtotal = chosen.reduce((sum, seat) => sum + Number(seat.price || 0), 0);
  const tax = Math.round((subtotal - discount) * 0.05);
  const fare = { subtotal, discount, tax, totalAmount: subtotal - discount + tax, couponCode };

  const toggleSeat = (seat) => {
    setSelected((current) => current.includes(seat.number)
      ? current.filter((number) => number !== seat.number)
      : [...current, seat.number]);
  };

  const applyCoupon = async (code) => {
    if (!code || !chosen.length) return;
    try {
      const result = await api.post('/bookings/quote', { seats: chosen, couponCode: code });
      setDiscount(result.data.discount);
      setCouponCode(result.data.couponCode || code);
      toast.success(result.data.discount ? `Coupon applied! You save ₹${result.data.discount}` : 'Coupon not valid or no discount');
    } catch (err) { toast.error(err.message); }
  };

  const proceed = async () => {
    if (!selected.length) return toast.warning('Select at least one seat');
    setSubmitting(true);
    try {
      await api.post('/bookings/locks', { rideId, seats: selected });
      proceeding.current = true;
      navigate(`/checkout?ride=${rideId}&seats=${selected.join(',')}`, { state: { couponCode } });
    } catch (err) {
      toast.error(err.message);
      if (availability) setAvailability(await api.get(`/bookings/availability/${rideId}`).then((r) => r.data).catch(() => availability));
    } finally { setSubmitting(false); }
  };

  return (
    <div className="bg-ink-50 py-8">
      <div className="container-x">
        <div className="card mb-6 p-5">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3">
              <Link to="/search" className="btn-secondary !px-2.5 !py-2"><IoArrowBack /></Link>
              <div>
                <h1 className="text-lg font-extrabold text-ink-900">{ride.from} <span className="text-brand-600">→</span> {ride.to}</h1>
                <p className="mt-1 text-sm text-ink-500">{ride.bus?.name || 'Bus'} · {formatDate(ride.departure, 'EEE, dd MMM yyyy')}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-ink-600">
              <span className="flex items-center gap-1.5"><IoTimeOutline className="text-brand-600" /> {formatDateTime(ride.departure)}</span>
              <span>{duration(ride.durationMinutes)} journey</span>
              <span className="flex items-center gap-1.5"><IoLocationSharp className="text-brand-600" /> {ride.boardingPoint}</span>
            </div>
          </div>
        </div>

        <div className="mb-6"><Stepper steps={['Select seats', 'Passenger details', 'Payment', 'Confirmation']} current={0} /></div>

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
          <SeatMap seats={seats} selected={selected} onToggle={toggleSeat} />
          <div className="space-y-4 lg:sticky lg:top-24">
            <FareSummary fare={fare} couponCode={couponCode} onApplyCoupon={applyCoupon} editable />
            <div className="card p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Selected seats</p>
              {selected.length ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {selected.map((number) => (
                    <button key={number} type="button" onClick={() => toggleSeat({ number })} className="rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 hover:bg-rose-50 hover:text-rose-600">{number} ✕</button>
                  ))}
                </div>
              ) : <p className="mt-2 text-sm text-ink-400">No seats selected yet.</p>}
              <button type="button" disabled={submitting || !selected.length} onClick={proceed} className="btn-primary mt-5 w-full !py-3">
                {submitting ? 'Holding seats…' : <>Continue <IoArrowForward /></>}
              </button>
              <p className="mt-2 text-center text-[11px] text-ink-400">Seats are held for 8 minutes while you check out.</p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-800">
              <strong>Live seat map:</strong> seat changes appear instantly as other travellers book.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
