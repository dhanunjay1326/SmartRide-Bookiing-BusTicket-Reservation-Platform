import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { IoOptionsOutline, IoClose, IoBusOutline } from 'react-icons/io5';
import SearchForm from '../components/forms/SearchForm.jsx';
import BusCard from '../components/cards/BusCard.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Pagination from '../components/common/Pagination.jsx';
import { useApi } from '../hooks/useApi.js';
import { BUS_TYPES, SORT_OPTIONS } from '../utils/constants.js';
import { formatDate, money } from '../utils/format.js';

export default function SearchResults() {
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filters, setFilters] = useState({
    type: params.get('busType') || '',
    minRating: params.get('minRating') || '',
    maxPrice: params.get('maxPrice') || '',
    sort: params.get('sort') || 'departure_asc',
    page: Number(params.get('page')) || 1,
  });

  const from = params.get('from') || '';
  const to = params.get('to') || '';
  const date = params.get('date') || '';
  const searchType = params.get('type') || 'buses';

  const query = useMemo(() => {
    const search = new URLSearchParams({ from, to, date, sort: filters.sort, page: String(filters.page), limit: '10' });
    if (filters.type) search.set('type', filters.type);
    if (filters.minRating) search.set('minRating', filters.minRating);
    if (filters.maxPrice) search.set('maxPrice', filters.maxPrice);
    return search.toString();
  }, [from, to, date, filters]);

  const { data, meta, loading, error, refresh } = useApi(`/buses/search?${query}`, { deps: [query] });

  useEffect(() => {
    const next = new URLSearchParams(params);
    Object.entries(filters).forEach(([key, value]) => {
      if (value) next.set(key === 'type' ? 'busType' : key, String(value));
      else next.delete(key === 'type' ? 'busType' : key);
    });
    setParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const setFilter = (key, value) => setFilters((current) => ({ ...current, [key]: value, page: 1 }));

  const filterPanel = (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-bold text-ink-900"><IoOptionsOutline /> Filters</h3>
        <button type="button" onClick={() => setFilters({ type: '', minRating: '', maxPrice: '', sort: 'departure_asc', page: 1 })} className="text-xs font-semibold text-brand-600">Reset</button>
      </div>

      <div className="mt-5">
        <p className="label">Sort by</p>
        <select value={filters.sort} onChange={(event) => setFilter('sort', event.target.value)} className="input">
          {SORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </div>
      <div className="mt-5">
        <p className="label">Bus type</p>
        <div className="space-y-2">
          {BUS_TYPES.map((type) => (
            <label key={type} className="flex cursor-pointer items-center gap-2 text-sm text-ink-600">
              <input type="radio" name="busType" checked={filters.type === type} onChange={() => setFilter('type', type)} className="accent-brand-600" />
              {type}
            </label>
          ))}
          <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-600">
            <input type="radio" name="busType" checked={!filters.type} onChange={() => setFilter('type', '')} className="accent-brand-600" /> All types
          </label>
        </div>
      </div>
      <div className="mt-5">
        <p className="label">Maximum fare · {filters.maxPrice ? money(filters.maxPrice) : 'Any'}</p>
        <input type="range" min="200" max="2500" step="50" value={filters.maxPrice || 2500} onChange={(event) => setFilter('maxPrice', event.target.value === '2500' ? '' : event.target.value)} className="w-full accent-brand-600" />
      </div>
      <div className="mt-5">
        <p className="label">Minimum rating</p>
        <select value={filters.minRating} onChange={(event) => setFilter('minRating', event.target.value)} className="input">
          <option value="">Any rating</option>
          <option value="4">4.0 and above</option>
          <option value="4.5">4.5 and above</option>
        </select>
      </div>
    </div>
  );

  return (
    <div className="bg-ink-50 py-8">
      <div className="container-x">
        <div className="card mb-6 p-4"><SearchForm type={searchType} compact /></div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold text-ink-900 sm:text-2xl">
              {from || 'Anywhere'} <span className="text-brand-600">→</span> {to || 'Anywhere'}
            </h1>
            <p className="mt-1 text-sm text-ink-500">
              {date ? formatDate(`${date}T00:00:00Z`, 'EEEE, dd MMM yyyy') : 'Today'} · {meta?.total || 0} options found
            </p>
          </div>
          <button type="button" onClick={() => setFiltersOpen((value) => !value)} className="btn-secondary lg:hidden"><IoOptionsOutline /> Filters</button>
        </div>

        <div className="grid gap-6 lg:grid-cols-[270px_1fr]">
          <aside className={`${filtersOpen ? 'block' : 'hidden'} lg:block`}>{filterPanel}</aside>
          <div className="space-y-4">
            {loading && [1, 2, 3].map((item) => <div key={item} className="skeleton h-52 w-full rounded-2xl" />)}
            {error && <EmptyState title="Search failed" description={error.message} actionLabel="Try again" onAction={refresh} />}
            {!loading && !error && (!data || data.length === 0) && (
              <EmptyState
                icon={IoBusOutline}
                title="No rides found"
                description="Try another date, route or loosen your filters."
                actionLabel="Search again"
                onAction={() => setFilters({ type: '', minRating: '', maxPrice: '', sort: 'departure_asc', page: 1 })}
              />
            )}
            {(data || []).map((result) => <BusCard key={result._id} result={result} />)}
            <Pagination meta={meta} onPage={(page) => setFilters((current) => ({ ...current, page }))} />
          </div>
        </div>
      </div>
    </div>
  );
}
