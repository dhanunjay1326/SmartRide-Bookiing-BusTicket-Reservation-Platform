import { useEffect, useState } from 'react';
import { IoLockClosed, IoCheckmarkCircle, IoCardOutline } from 'react-icons/io5';
import Modal from '../common/Modal.jsx';
import { money } from '../../utils/format.js';
import { ButtonLoader } from '../common/Spinner.jsx';

function loadRazorpay() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve(window.Razorpay);
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(window.Razorpay);
    script.onerror = () => reject(new Error('Could not load the payment gateway'));
    document.body.appendChild(script);
  });
}

export default function PaymentModal({ open, onClose, order, booking, onConfirm, submitting }) {
  const [method, setMethod] = useState('card');
  const isMock = order?.provider === 'mock';

  useEffect(() => { if (open) setMethod('card'); }, [open]);

  const pay = async () => {
    if (isMock) {
      onConfirm({ paymentId: `pay_mock_${Date.now()}`, signature: 'mock-signature', orderId: order.id });
      return;
    }
    try {
      const Razorpay = await loadRazorpay();
      const options = {
        key: order.key,
        amount: order.amount * 100,
        currency: order.currency || 'INR',
        name: 'Smart Ride',
        description: `Booking ${booking?.bookingId}`,
        order_id: order.id,
        handler: (response) => onConfirm({
          paymentId: response.razorpay_payment_id,
          signature: response.razorpay_signature,
          orderId: response.razorpay_order_id,
        }),
        modal: { ondismiss: onClose },
        theme: { color: '#4f46e5' },
      };
      new Razorpay(options).open();
    } catch (error) {
      onConfirm({ error: error.message });
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Complete payment" size="sm">
      <div className="space-y-5">
        <div className="rounded-xl bg-ink-50 p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-ink-600">Booking</span><span className="font-bold text-ink-900">{booking?.bookingId}</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-sm">
            <span className="text-ink-600">Amount payable</span><span className="text-xl font-extrabold text-brand-700">{money(booking?.totalAmount)}</span>
          </div>
        </div>

        {isMock && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
            <strong>Demo mode:</strong> no real money is charged. Click “Pay securely” to simulate a successful payment.
          </div>
        )}

        <div>
          <p className="label">Payment method</p>
          <div className="grid grid-cols-2 gap-2">
            {[
              ['card', 'Card / UPI', IoCardOutline],
              ['netbanking', 'Net banking', IoCheckmarkCircle],
            ].map(([value, label, Icon]) => (
              <button key={value} type="button" onClick={() => setMethod(value)} className={`flex items-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition ${method === value ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-ink-200 text-ink-600 hover:border-brand-300'}`}>
                <Icon /> {label}
              </button>
            ))}
          </div>
        </div>

        <button type="button" disabled={submitting} onClick={pay} className="btn-primary w-full !py-3">
          {submitting ? <ButtonLoader label="Verifying payment…" /> : <><IoLockClosed /> Pay {money(booking?.totalAmount)} securely</>}
        </button>
        <p className="text-center text-[11px] text-ink-400">Payments are encrypted and processed securely.</p>
      </div>
    </Modal>
  );
}
