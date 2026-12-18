import { Link, Navigate } from 'react-router-dom';
import { IoCarSport, IoShieldCheckmarkOutline, IoTimeOutline } from 'react-icons/io5';
import LoginForm from '../components/forms/LoginForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return <Navigate to="/" replace />;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-white">
      <div className="mx-auto grid max-w-6xl gap-0 px-4 py-8 lg:grid-cols-2 lg:py-12">
        <div className="order-2 lg:order-1 lg:pr-12">
          <div className="mx-auto max-w-md">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Welcome back</p>
            <h1 className="mt-2 text-3xl font-extrabold text-ink-900">Log in to your account</h1>
            <p className="mt-2 text-sm text-ink-500">Continue booking, managing and tracking your journeys.</p>
            <div className="mt-7"><LoginForm /></div>
            <p className="mt-6 text-center text-sm text-ink-500">
              New to Smart Ride? <Link to="/register" className="font-bold text-brand-600 hover:underline">Create an account</Link>
            </p>
          </div>
        </div>

        <div className="order-1 mb-8 overflow-hidden rounded-3xl bg-gradient-to-br from-ink-900 via-brand-900 to-brand-600 p-8 text-white lg:order-2 lg:mb-0 lg:p-12">
          <div className="grid-pattern h-full rounded-2xl p-6 sm:p-10">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 backdrop-blur"><IoCarSport className="text-2xl" /></span>
            <h2 className="mt-8 text-3xl font-extrabold leading-tight">Every great trip starts with a great booking.</h2>
            <p className="mt-4 text-sm leading-7 text-white/70">Join thousands of travellers who plan smarter, pay securely and travel with peace of mind.</p>
            <div className="mt-10 space-y-4">
              {[
                [IoShieldCheckmarkOutline, 'Protected payments', 'Your transactions are encrypted end to end.'],
                [IoTimeOutline, 'Real-time seat updates', 'Never book a seat someone else just took.'],
              ].map(([Icon, title, text]) => (
                <div key={title} className="flex items-start gap-3 rounded-xl bg-white/10 p-4 backdrop-blur">
                  <Icon className="mt-0.5 text-xl text-accent" />
                  <div><p className="text-sm font-bold">{title}</p><p className="text-xs text-white/60">{text}</p></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
