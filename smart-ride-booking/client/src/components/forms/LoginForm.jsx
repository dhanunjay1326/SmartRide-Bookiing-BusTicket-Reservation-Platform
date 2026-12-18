import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { IoEye, IoEyeOff, IoArrowForward } from 'react-icons/io5';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { DEMO_ACCOUNTS } from '../../utils/constants.js';
import { ButtonLoader } from '../common/Spinner.jsx';

const homeFor = (role) => (role === 'admin' ? '/admin' : role === 'operator' ? '/operator' : '/');

export default function LoginForm() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, setValue, formState: { errors } } = useForm();

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const session = await login(values);
      toast.success(`Welcome back, ${session.user.name.split(' ')[0]}!`);
      navigate(location.state?.from || homeFor(session.user.role), { replace: true });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const quickFill = (account) => {
    setValue('email', account.email);
    setValue('password', account.password);
  };

  return (
    <div>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="label">Email address</label>
          <input type="email" autoComplete="email" {...register('email', { required: 'Email is required' })} className="input" placeholder="you@example.com" />
          {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
        </div>
        <div>
          <label className="label">Password</label>
          <div className="relative">
            <input type={showPassword ? 'text' : 'password'} autoComplete="current-password" {...register('password', { required: 'Password is required' })} className="input !pr-11" placeholder="Enter your password" />
            <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700" aria-label="Toggle password">
              {showPassword ? <IoEyeOff /> : <IoEye />}
            </button>
          </div>
          {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>}
        </div>
        <div className="flex items-center justify-end">
          <Link to="/forgot-password" className="text-xs font-semibold text-brand-600 hover:underline">Forgot password?</Link>
        </div>
        <button type="submit" disabled={submitting} className="btn-primary w-full !py-3">
          {submitting ? <ButtonLoader label="Signing in…" /> : <>Log in <IoArrowForward /></>}
        </button>
      </form>

      <div className="mt-6">
        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-ink-200" />
          <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-400">Demo accounts</span>
          <div className="h-px flex-1 bg-ink-200" />
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {DEMO_ACCOUNTS.map((account) => (
            <button key={account.email} type="button" onClick={() => quickFill(account)} className="rounded-xl border border-ink-200 bg-ink-50 px-3 py-2 text-left transition hover:border-brand-300 hover:bg-brand-50">
              <span className="block text-xs font-bold text-ink-800">{account.role}</span>
              <span className="block truncate text-[10px] text-ink-500">{account.email}</span>
            </button>
          ))}
        </div>
        <p className="mt-2 text-center text-[11px] text-ink-400">Click an account to fill credentials, then log in.</p>
      </div>
    </div>
  );
}
