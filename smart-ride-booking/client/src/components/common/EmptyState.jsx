import { IoSearchOutline } from 'react-icons/io5';
import { Link } from 'react-router-dom';

export default function EmptyState({
  icon: Icon = IoSearchOutline,
  title = 'Nothing here yet',
  description = 'Try adjusting your search or filters.',
  actionLabel,
  actionTo,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink-300 bg-white px-6 py-16 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-3xl text-brand-600">
        <Icon />
      </div>
      <h3 className="text-lg font-bold text-ink-900">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-ink-500">{description}</p>
      {(actionLabel && actionTo) && (
        <Link to={actionTo} className="btn-primary mt-6">{actionLabel}</Link>
      )}
      {(actionLabel && onAction) && (
        <button type="button" onClick={onAction} className="btn-secondary mt-6">{actionLabel}</button>
      )}
    </div>
  );
}
