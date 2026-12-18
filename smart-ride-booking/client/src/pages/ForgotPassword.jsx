import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { IoMailOutline, IoArrowBack } from 'react-icons/io5';
import api from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const [devToken, setDevToken] = useState('');
  const [loading, setLoading] = useState(false);
  const toast = useToast();
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (values) => {
    setLoading(true);
    try {
      const result = await api.post('/auth/forgot-password', values);
      setSent(true);
      setDevToken(result.data.devToken || '');
    } catch (error) { toast.error(error.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="container-x flex min-h-[60vh] max-w-md items-center py-12">
      <div className="card w-full p-7">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><IoMailOutline className="text-2xl" /></span>
        <h1 className="mt-5 text-2xl font-extrabold text-ink-900">Forgot password?</h1>
        <p className="mt-2 text-sm text-ink-500">Enter your email and we'll send you a link to reset your password.</p>

        {sent ? (
          <div className="mt-6 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800">
            <p className="font-bold">Check your inbox</p>
            <p className="mt-1">If an account exists, a reset link is on its way.</p>
            {devToken && <Link to={`/reset-password?token=${devToken}`} className="mt-3 inline-block font-bold text-brand-600 underline">Open reset link (dev mode)</Link>}
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="label">Email address</label>
              <input type="email" {...register('email', { required: true, pattern: /^\S+@\S+\.\S+$/ })} className="input" placeholder="you@example.com" />
              {errors.email && <p className="mt-1 text-xs text-rose-600">Enter a valid email</p>}
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full !py-3">{loading ? 'Sending…' : 'Send reset link'}</button>
          </form>
        )}
        <Link to="/login" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-ink-500 hover:text-brand-600"><IoArrowBack /> Back to login</Link>
      </div>
    </div>
  );
}
