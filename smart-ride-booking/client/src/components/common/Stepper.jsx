import { IoCheckmark } from 'react-icons/io5';

export default function Stepper({ steps, current }) {
  return (
    <div className="flex items-center justify-between gap-2">
      {steps.map((step, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <div key={step} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-1.5 text-center">
              <span className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold transition ${done ? 'bg-emerald-500 text-white' : active ? 'bg-brand-600 text-white ring-4 ring-brand-100' : 'bg-ink-100 text-ink-400'}`}>
                {done ? <IoCheckmark /> : index + 1}
              </span>
              <span className={`text-[11px] font-semibold sm:text-xs ${active ? 'text-brand-700' : done ? 'text-emerald-700' : 'text-ink-400'}`}>{step}</span>
            </div>
            {index < steps.length - 1 && (
              <div className={`mx-2 mb-5 h-0.5 flex-1 rounded ${done ? 'bg-emerald-400' : 'bg-ink-200'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
