import { Link } from 'react-router-dom';
import { IoCarSport } from 'react-icons/io5';

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-2xl bg-brand-50 text-brand-600"><IoCarSport className="text-4xl" /></span>
      <p className="mt-6 text-6xl font-extrabold text-ink-200">404</p>
      <h1 className="mt-2 text-2xl font-extrabold text-ink-900">This route doesn't exist</h1>
      <p className="mt-2 max-w-md text-sm text-ink-500">The page you're looking for may have moved. Let's get you back on track.</p>
      <Link to="/" className="btn-primary mt-6">Back to home</Link>
    </div>
  );
}
