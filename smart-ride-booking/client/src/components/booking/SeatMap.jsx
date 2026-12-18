import { IoBusOutline } from 'react-icons/io5';

const COLUMN_LABELS = ['A', 'B', 'C'];

export default function SeatMap({ seats = [], selected = [], onToggle, maxSeats = 6 }) {
  const rows = [...new Set(seats.map((seat) => seat.row || Math.ceil(Number(seat.number) / 3)))].sort((a, b) => a - b);
  const byRow = (row, column) => seats.find((seat) =>
    (seat.row || Math.ceil(Number(seat.number) / 3)) === row && (seat.column || COLUMN_LABELS[(Number(seat.number) - 1) % 3]) === column,
  );

  const seatStyle = (seat, isSelected) => {
    if (isSelected) return 'border-brand-600 bg-brand-600 text-white shadow-md shadow-brand-600/30';
    if (seat?.status === 'booked') return 'border-ink-200 bg-ink-100 text-ink-300 cursor-not-allowed';
    if (seat?.status === 'locked') return 'border-amber-300 bg-amber-100 text-amber-600 cursor-not-allowed';
    if (!seat) return 'border-dashed border-ink-200 bg-transparent';
    return 'border-emerald-300 bg-emerald-50 text-emerald-700 hover:border-brand-400 hover:bg-brand-50';
  };

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-ink-900">Choose your seats</h3>
          <p className="mt-0.5 text-xs text-ink-500">Select up to {maxSeats} seats · held for 8 minutes</p>
        </div>
        <span className="chip"><IoBusOutline /> {seats.filter((seat) => seat.status === 'available').length} available</span>
      </div>

      <div className="mt-6 overflow-x-auto pb-2">
        <div className="mx-auto w-fit min-w-[300px] rounded-[2rem] border-2 border-ink-200 bg-ink-50 p-4">
          <div className="mb-4 flex items-center justify-between border-b border-dashed border-ink-300 pb-3">
            <span className="text-xs font-semibold text-ink-500">Front</span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-200 text-ink-600"><IoBusOutline /></span>
            <span className="text-xs font-semibold text-ink-500">Rear</span>
          </div>
          <div className="space-y-2.5">
            {rows.map((row) => (
              <div key={row} className="flex items-center justify-center gap-2">
                {COLUMN_LABELS.map((column, index) => {
                  const seat = byRow(row, column);
                  const isSelected = seat && selected.includes(seat.number);
                  const disabled = !seat || seat.status !== 'available' || (!isSelected && selected.length >= maxSeats);
                  return (
                    <div key={column} className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => seat && onToggle(seat)}
                        title={seat ? `Seat ${seat.number} · ${seat.type} · ₹${seat.price}` : ''}
                        className={`flex h-10 w-10 items-center justify-center rounded-lg border-2 text-xs font-bold transition ${seatStyle(seat, isSelected)}`}
                      >
                        {seat ? seat.number : '·'}
                      </button>
                      {index === 1 && <span className="w-6" />}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-4 border-t border-ink-100 pt-4 text-[11px] font-medium text-ink-600">
        <span className="flex items-center gap-1.5"><i className="h-3.5 w-3.5 rounded border-2 border-emerald-300 bg-emerald-50" /> Available</span>
        <span className="flex items-center gap-1.5"><i className="h-3.5 w-3.5 rounded border-2 border-brand-600 bg-brand-600" /> Selected</span>
        <span className="flex items-center gap-1.5"><i className="h-3.5 w-3.5 rounded border-2 border-amber-300 bg-amber-100" /> Held</span>
        <span className="flex items-center gap-1.5"><i className="h-3.5 w-3.5 rounded border-2 border-ink-200 bg-ink-100" /> Booked</span>
      </div>
    </div>
  );
}
