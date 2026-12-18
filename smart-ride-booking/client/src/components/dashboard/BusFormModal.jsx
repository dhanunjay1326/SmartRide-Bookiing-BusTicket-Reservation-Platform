import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import Modal from '../common/Modal.jsx';
import api from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';
import { AMENITIES, BUS_TYPES, CITIES } from '../../utils/constants.js';

const EMPTY = {
  name: '', registrationNumber: '', busType: 'AC Seater', capacity: 36, basePrice: 500,
  'route.from': 'Chennai', 'route.to': 'Bengaluru', 'route.distanceKm': 350,
};

export default function BusFormModal({ open, onClose, bus, onSaved, operatorId }) {
  const toast = useToast();
  const { register, handleSubmit, reset, setValue, formState: { errors, isSubmitting } } = useForm();

  useEffect(() => {
    if (!open) return;
    if (bus) {
      setValue('name', bus.name);
      setValue('registrationNumber', bus.registrationNumber);
      setValue('busType', bus.busType);
      setValue('capacity', bus.capacity);
      setValue('basePrice', bus.basePrice);
      setValue('route.from', bus.route?.from);
      setValue('route.to', bus.route?.to);
      setValue('route.distanceKm', bus.route?.distanceKm);
      if (bus.amenities) setTimeout(() => bus.amenities.forEach((item) => setValue(`amenities.${item}`, true)), 0);
    } else {
      reset(EMPTY);
    }
  }, [open, bus, reset, setValue]);

  const onSubmit = async (values) => {
    const amenities = Object.entries(values.amenities || {}).filter(([, checked]) => checked).map(([name]) => name);
    const payload = {
      name: values.name,
      registrationNumber: values.registrationNumber,
      busType: values.busType,
      capacity: Number(values.capacity),
      basePrice: Number(values.basePrice),
      amenities,
      route: {
        from: values.route.from,
        to: values.route.to,
        fromCity: values.route.from,
        toCity: values.route.to,
        distanceKm: Number(values.route.distanceKm),
      },
      stops: [
        { name: `${values.route.from} Central`, arrival: '06:00', distanceKm: 0 },
        { name: `${values.route.to} Bus Stand`, arrival: '12:00', distanceKm: Number(values.route.distanceKm) },
      ],
      operator: operatorId || undefined,
      isActive: values.isActive !== false,
    };
    try {
      const form = new FormData();
      Object.entries(payload).forEach(([key, value]) => {
        if (value === undefined) return;
        form.append(key, typeof value === 'object' ? JSON.stringify(value) : String(value));
      });
      const file = document.getElementById('bus-image')?.files?.[0];
      if (file) form.append('image', file);
      if (bus) await api.put(`/buses/${bus._id}`, form, { headers: { 'Content-Type': 'multipart/form-data' } });
      else await api.post('/buses', form, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success(bus ? 'Bus updated' : 'Bus added');
      onSaved?.();
      onClose();
    } catch (error) { toast.error(error.message); }
  };

  return (
    <Modal open={open} onClose={onClose} title={bus ? 'Edit bus' : 'Add a new bus'} size="lg">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Bus name</label>
            <input {...register('name', { required: true })} className="input" placeholder="e.g. SR Travels Volvo" />
            {errors.name && <p className="mt-1 text-xs text-rose-600">Required</p>}
          </div>
          <div>
            <label className="label">Registration number</label>
            <input {...register('registrationNumber', { required: true })} className="input" placeholder="TN10AB1234" />
          </div>
          <div>
            <label className="label">Bus type</label>
            <select {...register('busType')} className="input">{BUS_TYPES.map((type) => <option key={type}>{type}</option>)}</select>
          </div>
          <div>
            <label className="label">Seating capacity</label>
            <input type="number" {...register('capacity', { required: true, min: 8, max: 80 })} className="input" />
          </div>
          <div>
            <label className="label">Base price (₹)</label>
            <input type="number" {...register('basePrice', { required: true, min: 1 })} className="input" />
          </div>
          <div>
            <label className="label">Bus image (optional)</label>
            <input id="bus-image" type="file" accept="image/*" className="input !py-2" />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div><label className="label">From</label><input list="bus-cities" {...register('route.from', { required: true })} className="input" /></div>
          <div><label className="label">To</label><input list="bus-cities" {...register('route.to', { required: true })} className="input" /></div>
          <div><label className="label">Distance (km)</label><input type="number" {...register('route.distanceKm')} className="input" /></div>
          <datalist id="bus-cities">{CITIES.map((city) => <option key={city} value={city} />)}</datalist>
        </div>

        <div>
          <p className="label">Amenities</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {AMENITIES.map((amenity) => (
              <label key={amenity} className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-ink-200 px-3 py-1.5 text-xs font-medium text-ink-600">
                <input type="checkbox" {...register(`amenities.${amenity}`)} className="accent-brand-600" /> {amenity}
              </label>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-ink-100 pt-4">
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={isSubmitting} className="btn-primary">{isSubmitting ? 'Saving…' : bus ? 'Save changes' : 'Add bus'}</button>
        </div>
      </form>
    </Modal>
  );
}
