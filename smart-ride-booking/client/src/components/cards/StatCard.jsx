export default function StatCard({ label, value, hint, icon: Icon, tone = 'brand' }) {
  const tones = {
    brand: 'bg-brand-50 text-brand-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    sky: 'bg-sky-50 text-sky-600',
    rose: 'bg-rose-50 text-rose-600',
  };
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-ink-400">{label}</p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight text-ink-900">{value}</p>
          {hint && <p className="mt-1 text-[11px] text-ink-500">{hint}</p>}
        </div>
        {Icon && <span className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${tones[tone]}`}><Icon /></span>}
      </div>
    </div>
  );
}
