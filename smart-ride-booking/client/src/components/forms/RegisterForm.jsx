import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { IoArrowForward } from 'react-icons/io5';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { ButtonLoader } from '../common/Spinner.jsx';

export default function RegisterForm() {
  const { register: registerUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [submitting, setSubmitting] = useState(false);
  const [role, setRole] = useState(params.get('role') === 'operator' ? 'operator' : 'customer');
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues: { role } });

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const session = await registerUser(values);
      toast.success('Account created. Welcome to Smart Ride!');
      navigate(session.user.role === 'operator' ? '/operator' : '/', { replace: true });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-2 rounded-xl bg-ink-100 p-1">
        {['customer', 'operator'].map((option) => (
          <button key={option} type="button" onClick={() => setRole(option)} className={`rounded-lg py-2 text-sm font-bold capitalize transition ${role === option ? 'bg-white text-brand-700 shadow-sm' : 'text-ink-500 hover:text-ink-700'}`}>
            {option}
          </button>
        ))}
      </div>
      <input type="hidden" value={role} {...register('role')} />

      <div>
        <label className="label">Full name</label>
        <input {...register('name', { required: 'Name is required', minLength: 2 })} className="input" placeholder="Your name" />
        {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
      </div>
      <div>
        <label className="label">Email address</label>
        <input type="email" {...register('email', { required: 'Email is required', pattern: /^\S+@\S+\.\S+$/ })} className="input" placeholder="you@example.com" />
        {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Phone</label>
          <input {...register('phone')} className="input" placeholder="9876543210" />
        </div>
        <div>
          <label className="label">City</label>
          <input {...register('city')} className="input" placeholder="Chennai" />
        </div>
      </div>
      {role === 'operator' && (
        <div>
          <label className="label">Company name</label>
          <input {...register('companyName')} className="input" placeholder="Your travel company" />
        </div>
      )}
      <div>
        <label className="label">Password</label>
        <input type="password" {...register('password', {
          required: 'Password is required',
          minLength: { value: 8, message: 'At least 8 characters' },
          pattern: { value: /^(?=.*[A-Z])(?=.*\d).+$/, message: 'Include an uppercase letter and a number' },
        })} className="input" placeholder="Min 8 chars with a capital and number" />
        {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>}
      </div>
      <button type="submit" disabled={submitting} className="btn-primary w-full !py-3">
        {submitting ? <ButtonLoader label="Creating account…" /> : <>Create account <IoArrowForward /></>}
      </button>
    </form>
  );
}
