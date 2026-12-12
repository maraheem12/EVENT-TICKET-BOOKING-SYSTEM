import { Search, X } from 'lucide-react';

export interface EventFilterValues {
  keyword: string;
  category: string;
  startDate: string;
  endDate: string;
  minPrice: string;
  maxPrice: string;
}

export const INITIAL_FILTERS: EventFilterValues = {
  keyword: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: ''
};

interface SearchFilterBarProps {
  filters: EventFilterValues;
  onChange: (next: EventFilterValues) => void;
  onClear: () => void;
}

export function SearchFilterBar({ filters, onChange, onClear }: SearchFilterBarProps) {
  const hasActiveFilters = Object.values(filters).some((v) => v !== '');

  const update = (key: keyof EventFilterValues, value: string) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <section
      aria-label="Search and filter events"
      className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-4 mb-8"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="lg:col-span-2">
          <label htmlFor="filter-keyword" className="block text-xs font-medium text-[#475569] mb-1">
            Keyword (name or venue)
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="filter-keyword"
              type="text"
              value={filters.keyword}
              onChange={(e) => update('keyword', e.target.value)}
              placeholder="Search events or venues..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-md text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:border-[#1D4ED8]"
            />
          </div>
        </div>

        <div>
          <label htmlFor="filter-category" className="block text-xs font-medium text-[#475569] mb-1">
            Category
          </label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={(e) => update('category', e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-md text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
          >
            <option value="">All categories</option>
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-start" className="block text-xs font-medium text-[#475569] mb-1">
            From date
          </label>
          <input
            id="filter-start"
            type="date"
            value={filters.startDate}
            onChange={(e) => update('startDate', e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-md text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
          />
        </div>

        <div>
          <label htmlFor="filter-end" className="block text-xs font-medium text-[#475569] mb-1">
            To date
          </label>
          <input
            id="filter-end"
            type="date"
            value={filters.endDate}
            onChange={(e) => update('endDate', e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-[#E2E8F0] rounded-md text-[#0F172A] focus:outline-none focus:border-[#1D4ED8]"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="filter-min" className="block text-xs font-medium text-[#475569] mb-1">
              Min ($)
            </label>
            <input
              id="filter-min"
              type="number"
              min="0"
              value={filters.minPrice}
              onChange={(e) => update('minPrice', e.target.value)}
              placeholder="0"
              className="w-full px-2.5 py-2 text-sm bg-white border border-[#E2E8F0] rounded-md text-[#0F172A] tabular-nums focus:outline-none focus:border-[#1D4ED8]"
            />
          </div>
          <div>
            <label htmlFor="filter-max" className="block text-xs font-medium text-[#475569] mb-1">
              Max ($)
            </label>
            <input
              id="filter-max"
              type="number"
              min="0"
              value={filters.maxPrice}
              onChange={(e) => update('maxPrice', e.target.value)}
              placeholder="500"
              className="w-full px-2.5 py-2 text-sm bg-white border border-[#E2E8F0] rounded-md text-[#0F172A] tabular-nums focus:outline-none focus:border-[#1D4ED8]"
            />
          </div>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="mt-3 pt-3 border-t border-[#E2E8F0] flex justify-end">
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A]"
          >
            <X className="w-3.5 h-3.5" />
            <span>Clear filters</span>
          </button>
        </div>
      )}
    </section>
  );
}

