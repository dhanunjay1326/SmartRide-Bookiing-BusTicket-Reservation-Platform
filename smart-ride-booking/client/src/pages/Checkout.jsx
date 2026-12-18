import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { IoArrowBack, IoPersonOutline, IoLocationSharp, IoLockClosed } from 'react-icons/io5';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useApi } from '../hooks/useApi.js';
import PageLoader from '../components/common/Spinner.jsx';
import Stepper from '../components/common/Stepper.jsx';
import FareSummary from '../components/booking/FareSummary.jsx';
import PaymentModal from '../components/booking/PaymentModal.jsx';
import { money, formatDateTime } from '../utils/format.js';

export default function Checkout() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const toast = useToast();
  const rideId = params.get('ride');
  const bookingId = params.get('booking');
  const seatNumbers = (params.get('seats') || '').split(',').filter(Boolean);
  const couponFromState = params.get('coupon') || '';

  const [existing, setExisting] = useState(null);
  const [order, setOrder] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { data: rideData, loading: rideLoading } = useApi(rideId ? `/rides/${rideId}` : null, { immediate: Boolean(rideId) });

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({ defaultValues: { couponCode: couponFromState } });
  const couponCode = watch('couponCode') || '';

  useEffect(() => {
    if (!bookingId) return;
    api.get(`/bookings/${bookingId}`)
      .then((result) => {
        setExisting(result.data);
        setValue('boardingPoint', result.data.boardingPoint);
        setValue('droppingPoint', result.data.droppingPoint);
      })
      .catch((err) => setError(err.message));
  }, [bookingId, setValue]);

  useEffect(() => {
    if (user?.name) setValue('passengers.0.name', user.name);
  }, [user, setValue]);

  const ride = rideData?.ride;
  const seats = useMemo(() => {
    if (existing) return existing.seats;
    return seatNumbers.map((number) => ride?.seats?.find((seat) => seat.number === number) || { number, price: ride?.price || 0, type: 'lower' });
  }, [existing, seatNumbers, ride]);

  const subtotal = seats.reduce((sum, seat) => sum + Number(seat.price || 0), 0);
  const discount = existing?.discount || 0;
  const tax = existing?.tax ?? Math.round((subtotal - discount) * 0.05);
  const fare = {
    subtotal: existing?.subtotal || subtotal,
    discount,
    tax,
    totalAmount: existing?.totalAmount || subtotal - discount + tax,
    couponCode: existing?.couponCode || couponCode,
  };

  if (authLoading || (rideId && rideLoading)) return <PageLoader label="Preparing checkout…" />;
  if (!rideId && !bookingId) return <div className="container-x py-16 text-center text-rose-600">No booking selected.</div>;
  if (error) return <div className="container-x py-16 text-center text-rose-600">{error}</div>;

  const onSubmit = async (values) => {
    setSubmitting(true);
    setError('');
    try {
      let booking = existing;
      if (!booking) {
        const payload = {
          rideId,
          seats: seats.map((seat) => ({ number: seat.number })),
          passengers: seats.map((_, index) => ({
            name: values.passengers?.[index]?.name || user.name,
            age: Number(values.passengers?.[index]?.age) || 0,
            gender: values.passengers?.[index]?.gender || '',
          })),
          boardingPoint: values.boardingPoint || ride?.boardingPoint,
          droppingPoint: values.droppingPoint || ride?.droppingPoint,
          couponCode: values.couponCode,
        };
        const created = await api.post('/bookings', payload);
        booking = created.data;
      }
      const result = await api.post('/payments/create-order', { bookingId: booking._id });
      setExisting(booking);
      setOrder(result.data.order);
      setModalOpen(true);
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally { setSubmitting(false); }
  };

  const onConfirmPayment = async (details) => {
    if (details.error) return toast.error(details.error);
    setSubmitting(true);
    try {
      const result = await api.post('/payments/verify', details);
      setModalOpen(false);
      toast.success('Payment successful! Your ticket is ready.');
      navigate(`/booking-success/${result.data.booking._id}`, { replace: true });
    } catch (err) {
      toast.error(err.message);
      setError(err.message);
    } finally { setSubmitting(false); }
  };

  return (
    <div className="bg-ink-50 py-8">
      <div className="container-x">
        <div className="mb-6"><Stepper steps={['Select seats', 'Passenger details', 'Payment', 'Confirmation']} current={existing ? 2 : 1} /></div>

        <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="card p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <Link to={rideId ? `/seats/${rideId}` : '/bookings'} className="btn-secondary !px-2.5 !py-2"><IoArrowBack /></Link>
                <div>
                  <h1 className="text-lg font-extrabold text-ink-900">Passenger details</h1>
                  <p className="text-xs text-ink-500">Names must match your government-issued ID.</p>
                </div>
              </div>

              <div className="mt-6 space-y-5">
                {seats.map((seat, index) => (
                  <div key={seat.number} className="rounded-xl border border-ink-200 p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="chip"><IoPersonOutline /> Passenger {index + 1} · Seat {seat.number}</span>
                      <span className="text-xs font-semibold text-ink-500">{money(seat.price)}</span>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className="sm:col-span-2">
                        <label className="label">Full name</label>
                        <input {...register(`passengers.${index}.name`, { required: 'Name is required', minLength: 2 })} defaultValue={index === 0 ? user?.name : ''} className="input" placeholder="As on ID" />
                        {errors.passengers?.[index]?.name && <p className="mt-1 text-xs text-rose-600">{errors.passengers[index].name.message}</p>}
                      </div>
                      <div>
                        <label className="label">Age</label>
                        <input type="number" min="0" max="120" {...register(`passengers.${index}.age`)} className="input" placeholder="Age" />
                      </div>
                      <div>
                        <label className="label">Gender</label>
                        <select {...register(`passengers.${index}.gender`)} className="input">
                          <option value="">Select</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-5 sm:p-6">
              <h2 className="text-base font-bold text-ink-900">Boarding & dropping points</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label"><IoLocationSharp className="mr-1 inline" /> Boarding point</label>
                  <input {...register('boardingPoint')} defaultValue={existing?.boardingPoint || ride?.boardingPoint || ''} className="input" placeholder="Boarding point" />
                </div>
                <div>
                  <label className="label"><IoLocationSharp className="mr-1 inline" /> Dropping point</label>
                  <input {...register('droppingPoint')} defaultValue={existing?.droppingPoint || ride?.droppingPoint || ''} className="input" placeholder="Dropping point" />
                </div>
              </div>
            </div>

            {error && <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

            <button type="submit" disabled={submitting} className="btn-primary w-full !py-3.5">
              {submitting ? 'Processing…' : <><IoLockClosed /> Continue to payment · {money(fare.totalAmount)}</>}
            </button>
          </form>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="card p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">Trip summary</p>
              <h3 className="mt-2 text-base font-bold text-ink-900">{existing?.from || ride?.from} → {existing?.to || ride?.to}</h3>
              <p className="mt-1 text-xs text-ink-500">{formatDateTime(existing?.travelDate || ride?.departure)}</p>
              <p className="mt-3 text-xs text-ink-500">Seats: <strong className="text-ink-800">{seats.map((seat) => seat.number).join(', ')}</strong></p>
            </div>
            <FareSummary fare={fare} editable={!existing} couponCode={couponCode} onApplyCoupon={(code) => setValue('couponCode', code)} />
            <div className="rounded-xl border border-brand-200 bg-brand-50 p-4 text-xs leading-5 text-brand-800">
              <strong>Secure checkout.</strong> Your payment is processed by our verified gateway and your ticket is emailed instantly.
            </div>
          </aside>
        </div>
      </div>

      <PaymentModal open={modalOpen} onClose={() => setModalOpen(false)} order={order} booking={existing} onConfirm={onConfirmPayment} submitting={submitting} />
    </div>
  );
}
