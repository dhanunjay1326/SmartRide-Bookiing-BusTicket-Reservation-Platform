import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { IoSwapHorizontal, IoLocationSharp, IoCalendarOutline, IoSearch } from 'react-icons/io5';
import { CITIES } from '../../utils/constants.js';
import { dateInputValue } from '../../utils/format.js';

export default function SearchForm({ type = 'buses', compact = false }) {
  const navigate = useNavigate();
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    defaultValues: {
      from: 'Chennai',
      to: 'Bengaluru',
      date: dateInputValue(),
      type,
    },
  });
  const from = watch('from');
  const to = watch('to');

  const swap = () => {
    setValue('from', to);
    setValue('to', from);
  };

  const onSubmit = (values) => {
    const params = new URLSearchParams({
      type: values.type,
      from: values.from.trim(),
      to: values.to.trim(),
      date: values.date,
    });
    navigate(`/search?${params}`);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={`grid gap-3 rounded-2xl bg-white p-3 shadow-2xl shadow-ink-900/20 ${compact ? 'md:grid-cols-[1fr_1fr_1fr_auto]' : 'md:grid-cols-[1fr_auto_1fr_1fr_auto]'}`}
    >
      <div className="relative">
        <IoLocationSharp className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-600" />
        <input list="sr-cities" {...register('from', { required: 'Enter departure city' })} className="input !py-3 !pl-10" placeholder="From" aria-label="From" />
        {errors.from && <p className="mt-1 text-xs text-rose-600">{errors.from.message}</p>}
      </div>

      {!compact && (
        <button type="button" onClick={swap} className="mx-auto flex h-10 w-10 items-center justify-center self-center rounded-full border border-ink-200 text-brand-600 transition hover:rotate-180 hover:border-brand-400" aria-label="Swap cities">
          <IoSwapHorizontal />
        </button>
      )}

      <div className="relative">
        <IoLocationSharp className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-accent" />
        <input list="sr-cities" {...register('to', { required: 'Enter destination city' })} className="input !py-3 !pl-10" placeholder="To" aria-label="To" />
        {errors.to && <p className="mt-1 text-xs text-rose-600">{errors.to.message}</p>}
      </div>

      <div className="relative">
        <IoCalendarOutline className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
        <input type="date" min={dateInputValue()} {...register('date', { required: 'Choose a date' })} className="input !py-3 !pl-10" aria-label="Travel date" />
        {errors.date && <p className="mt-1 text-xs text-rose-600">{errors.date.message}</p>}
      </div>

      <input type="hidden" {...register('type')} />

      <button type="submit" className="btn-primary !py-3 md:px-7">
        <IoSearch className="text-lg" /> Search
      </button>

      <datalist id="sr-cities">
        {CITIES.map((city) => <option key={city} value={city} />)}
      </datalist>
    </form>
  );
}
