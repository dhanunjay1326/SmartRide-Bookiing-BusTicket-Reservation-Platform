import { IoChevronBack, IoChevronForward } from 'react-icons/io5';

export default function Pagination({ meta, onPage, compact = false }) {
  if (!meta || meta.totalPages <= 1) return null;
  const { page, totalPages, total } = meta;
  const pages = Array.from({ length: Math.min(totalPages, 7) }, (_, index) => {
    const start = Math.max(1, Math.min(page - 3, totalPages - 6));
    return start + index;
  }).filter((value) => value <= totalPages);

  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 ${compact ? 'py-2' : 'py-5'}`}>
      <p className="text-xs text-ink-500">
        Page <span className="font-semibold text-ink-800">{page}</span> of {totalPages} · {total} results
      </p>
      <div className="flex items-center gap-1">
        <button type="button" disabled={!meta.hasPrev} onClick={() => onPage(page - 1)} className="btn-secondary !px-2.5 !py-2"><IoChevronBack /></button>
        {pages.map((value) => (
          <button
            type="button"
            key={value}
            onClick={() => onPage(value)}
            className={`h-9 min-w-9 rounded-lg px-2 text-sm font-semibold transition ${value === page ? 'bg-brand-600 text-white' : 'text-ink-600 hover:bg-ink-100'}`}
          >
            {value}
          </button>
        ))}
        <button type="button" disabled={!meta.hasNext} onClick={() => onPage(page + 1)} className="btn-secondary !px-2.5 !py-2"><IoChevronForward /></button>
      </div>
    </div>
  );
}
