import { useState } from 'react';
import { IoReceiptOutline, IoCheckmarkCircle } from 'react-icons/io5';
import { money } from '../../utils/format.js';

export default function FareSummary({ fare, onApplyCoupon, couponCode = '', editable = false }) {
  const [code, setCode] = useState(couponCode || '');

  return (
    <div className="card p-5">
      <h3 className="flex items-center gap-2 text-base font-bold text-ink-900"><IoReceiptOutline className="text-brand-600" /> Fare summary</h3>

      {editable && (
        <div className="mt-4">
          <label className="label">Coupon code</label>
          <div className="flex gap-2">
            <input value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} className="input uppercase" placeholder="SAVE10" />
            <button type="button" onClick={() => onApplyCoupon?.(code)} className="btn-secondary !px-4">Apply</button>
          </div>
          <p className="mt-1.5 text-[11px] text-ink-400">Try SAVE10, FIRST20 or WEEKEND15</p>
        </div>
      )}

      <div className="mt-5 space-y-3 text-sm">
        <div className="flex justify-between text-ink-600"><span>Base fare</span><span className="font-semibold text-ink-800">{money(fare?.subtotal)}</span></div>
        <div className="flex justify-between text-ink-600"><span>Discount {fare?.couponCode && <span className="text-emerald-600">({fare.couponCode})</span>}</span><span className="font-semibold text-emerald-600">− {money(fare?.discount)}</span></div>
        <div className="flex justify-between text-ink-600"><span>Taxes & fees</span><span className="font-semibold text-ink-800">{money(fare?.tax)}</span></div>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-dashed border-ink-200 pt-4">
        <span className="font-bold text-ink-900">Total payable</span>
        <span className="text-2xl font-extrabold text-brand-700">{money(fare?.totalAmount)}</span>
      </div>
      {fare?.discount > 0 && (
        <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700"><IoCheckmarkCircle /> You saved {money(fare.discount)}</p>
      )}
    </div>
  );
}
