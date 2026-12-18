import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Modal from '../common/Modal.jsx';
import api from '../../api/client.js';
import { useApi } from '../../hooks/useApi.js';
import { useToast } from '../../context/ToastContext.jsx';

const toLocalInput = (date) => {
  if (!date) return '';
  const value = new Date(date);
  const offset = value.getTimezoneOffset();
  return new Date(value.getTime() - offset * 60_000).toISOString().slice(0, 16);
};

export default function RideFormModal({ open, onClose, ride, busId, onSaved }) {
  const toast = useToast();
  const { data: buses } = useApi('/buses?limit=100');
  const [selectedBus, setSelectedBus] = useState('');
  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } = useForm();
  const busWatch = watch('busId');
  const departure = watch('departure');

  useEffect(() => {
    if (!open) return;
    if (ride) {
      setValue('busId', String(ride.bus?._id || ride.bus));
      setValue('from', ride.from);
      setValue('to', ride.to);
      setValue('departure', toLocalInput(ride.departure));
      setValue('arrival', toLocalInput(ride.arrival));
      setValue('price', ride.price);
      setValue('capacity', ride.totalSeats);
      setValue('boardingPoint', ride.boardingPoint);
      setValue('droppingPoint', ride.droppingPoint);
      setValue('status', ride.status);
    } else {
      reset({ busId: busId || '', from: '', to: '', price: 500, capacity: 36, status: 'scheduled' });
    }
  }, [open, ride, busId, reset, setValue]);

  useEffect(() => {
    const bus = (buses || []).find((item) => String(item._id) === String(busWatch));
    if (bus && !ride) {
      setValue('from', bus.route?.from);
      setValue('to', bus.route?.to);
      setValue('price', bus.basePrice);
      setValue('capacity', bus.capacity);
      setValue('boardingPoint', `${bus.route?.from} Central`);
      setValue('droppingPoint', `${bus.route?.to} Bus Stand`);
    }
    setSelectedBus(bus?._id || '');
  }, [busWatch, buses, ride, setValue]);

  useEffect(() => {
    if (!departure || ride) return;
    const arrival = new Date(departure).getTime() + 6 * 3_600_000;
    setValue('arrival', toLocalInput(new Date(arrival)));
  }, [departure, ride, setValue]);

  const onSubmit = async (values) => {
    const payload = {
      busId: values.busId,
      from: values.from,
      to: values.to,
      departure: new Date(values.departure).toISOString(),
      arrival: new Date(values.arrival).toISOString(),
      price: Number(values.price),
      capacity: Number(values.capacity),
      boardingPoint: values.boardingPoint,
      droppingPoint: values.droppingPoint,
      status: values.status,
    };
    try {
      if (ride) await api.put(`/rides/${ride._id}`, payload);
      else await api.post('/rides', payload);
      toast.success(ride ? 'Schedule updated' : 'Ride scheduled');
      onSaved?.();
      onClose();
    } catch (error) { toast.error(error.message); }
  };

  return (
    <Modal open={open} onClose={onClose} title={ride ? 'Edit schedule' : 'Schedule a new ride'} size="lg">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label className="label">Bus</label>
          <select {...register('busId', { required: true })} className="input">
            <option value="">Choose a bus</option>
            {(buses || []).map((bus) => <option key={bus._id} value={bus._id}>{bus.name} · {bus.registrationNumber}</option>)}
          </select>
          {errors.busId && <p className="mt-1 text-xs text-rose-600">Choose a bus</p>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label">From</label><input {...register('from', { required: true })} className="input" /></div>
          <div><label className="label">To</label><input {...register('to', { required: true })} className="input" /></div>
          <div>
            <label className="label">Departure</label>
            <input type="datetime-local" {...register('departure', { required: true })} className="input" />
            {errors.departure && <p className="mt-1 text-xs text-rose-600">Required</p>}
          </div>
          <div>
            <label className="label">Arrival</label>
            <input type="datetime-local" {...register('arrival', { required: true })} className="input" />
          </div>
          <div><label className="label">Price per seat (₹)</label><input type="number" {...register('price', { required: true, min: 1 })} className="input" /></div>
          <div><label className="label">Capacity</label><input type="number" {...register('capacity', { required: true })} className="input" /></div>
          <div><label className="label">Boarding point</label><input {...register('boardingPoint')} className="input" /></div>
          <div><label className="label">Dropping point</label><input {...register('droppingPoint')} className="input" /></div>
          <div>
            <label className="label">Status</label>
            <select {...register('status')} className="input"><option value="scheduled">Scheduled</option><option value="cancelled">Cancelled</option><option value="completed">Completed</option></select>
          </div>
        </div>
        {selectedBus && <p className="rounded-lg bg-brand-50 p-3 text-xs text-brand-700">Seats will be generated automatically for this schedule.</p>}
        <div className="flex justify-end gap-2 border-t border-ink-100 pt-4">
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={isSubmitting} className="btn-primary">{isSubmitting ? 'Saving…' : ride ? 'Save changes' : 'Schedule ride'}</button>
        </div>
      </form>
    </Modal>
  );
}
