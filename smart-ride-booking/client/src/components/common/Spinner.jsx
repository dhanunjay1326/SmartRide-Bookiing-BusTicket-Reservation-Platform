export function Spinner({ size = 'md', className = '' }) {
  const dimensions = { sm: 'h-4 w-4', md: 'h-6 w-6', lg: 'h-10 w-10' }[size] || 'h-6 w-6';
  return (
    <span className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${dimensions} ${className}`} role="status" aria-label="Loading" />
  );
}

export function PageLoader({ label = 'Loading…' }) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-brand-600">
      <Spinner size="lg" />
      <p className="text-sm font-medium text-ink-500">{label}</p>
    </div>
  );
}

export function ButtonLoader({ label = 'Please wait…' }) {
  return <><Spinner size="sm" /> {label}</>;
}

export default PageLoader;
