import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import api from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { token: params.get('token') || '' } });

  const onSubmit = async (values) => {
    setLoading(true);
    try {
      await api.post('/auth/reset-password', values);
      toast.success('Password reset. Please log in.');
      navigate('/login', { replace: true });
    } catch (error) { toast.error(error.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="container-x flex min-h-[60vh] max-w-md items-center py-12">
      <div className="card w-full p-7">
        <h1 className="text-2xl font-extrabold text-ink-900">Set a new password</h1>
        <p className="mt-2 text-sm text-ink-500">Choose a strong password you haven't used before.</p>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <input type="hidden" {...register('token', { required: true })} />
          <div>
            <label className="label">New password</label>
            <input type="password" {...register('password', { required: true, minLength: 8, pattern: /^(?=.*[A-Z])(?=.*\d).+$/ })} className="input" />
            {errors.password && <p className="mt-1 text-xs text-rose-600">At least 8 chars with a capital and number</p>}
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full !py-3">{loading ? 'Updating…' : 'Reset password'}</button>
        </form>
        <Link to="/login" className="mt-5 inline-block text-sm font-semibold text-brand-600">Back to login</Link>
      </div>
    </div>
  );
}
