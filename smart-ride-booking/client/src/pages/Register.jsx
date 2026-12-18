import { Navigate } from 'react-router-dom';
import { IoCheckmarkCircle, IoBusinessOutline, IoPersonOutline } from 'react-icons/io5';
import RegisterForm from '../components/forms/RegisterForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const benefits = [
  ['Fast checkout', 'Save your details and book in seconds next time.'],
  ['Digital tickets', 'Your tickets are always in your account.'],
  ['Exclusive deals', 'Member-only coupons and fare alerts.'],
];

export default function Register() {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/" replace />;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-ink-50 py-10">
      <div className="container-x max-w-5xl">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
          <div className="card p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Get started</p>
            <h1 className="mt-2 text-3xl font-extrabold text-ink-900">Create your account</h1>
            <p className="mt-2 text-sm text-ink-500">Booking as a traveller or listing buses as an operator? We've got you covered.</p>
            <div className="mt-7"><RegisterForm /></div>
            <p className="mt-5 text-center text-xs text-ink-400">By continuing you agree to our Terms and Privacy Policy.</p>
          </div>

          <div className="flex flex-col gap-6">
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 to-accent p-7 text-white">
              <div className="absolute inset-0 grid-pattern opacity-30" />
              <div className="relative">
                <h2 className="text-xl font-extrabold">Two ways to join</h2>
                <div className="mt-5 space-y-4">
                  <div className="flex gap-3 rounded-xl bg-white/10 p-4 backdrop-blur">
                    <IoPersonOutline className="mt-0.5 shrink-0 text-xl" />
                    <div><p className="text-sm font-bold">Customer</p><p className="text-xs text-white/70">Search, compare and book tickets for yourself and your group.</p></div>
                  </div>
                  <div className="flex gap-3 rounded-xl bg-white/10 p-4 backdrop-blur">
                    <IoBusinessOutline className="mt-0.5 shrink-0 text-xl" />
                    <div><p className="text-sm font-bold">Transport operator</p><p className="text-xs text-white/70">Add buses, publish schedules and manage bookings and earnings.</p></div>
                  </div>
                </div>
              </div>
            </div>
            <div className="card p-6">
              <h3 className="text-sm font-bold text-ink-900">Member benefits</h3>
              <ul className="mt-4 space-y-3">
                {benefits.map(([title, text]) => (
                  <li key={title} className="flex gap-2.5 text-sm">
                    <IoCheckmarkCircle className="mt-0.5 shrink-0 text-emerald-500" />
                    <span><strong className="text-ink-800">{title}.</strong> <span className="text-ink-500">{text}</span></span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
