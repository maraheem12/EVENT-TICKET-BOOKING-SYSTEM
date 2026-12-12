import { useEffect, useState, useCallback } from 'react';
import { Calendar, MapPin, Ticket } from 'lucide-react';
import { apiClient, getApiErrorMessage } from '../api/client';
import { EventItem } from '../types';
import {
  EventFilterValues,
  INITIAL_FILTERS,
  SearchFilterBar
} from '../components/SearchFilterBar';

export function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [filters, setFilters] = useState<EventFilterValues>(INITIAL_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  const fetchEvents = useCallback(async (activeFilters: EventFilterValues) => {
    setLoading(true);
    setError(null);
    try {
      const hasFilters = Object.values(activeFilters).some((v) => v !== '');
      if (!hasFilters) {
        const res = await apiClient.get<EventItem[]>('/events');
        setEvents(res.data);
      } else {
        const params: Record<string, string> = {};
        if (activeFilters.keyword.trim()) params.q = activeFilters.keyword.trim();
        if (activeFilters.category) params.category = activeFilters.category;
        if (activeFilters.startDate) params.startDate = activeFilters.startDate;
        if (activeFilters.endDate) {
          params.endDate = `${activeFilters.endDate}T23:59:59.999Z`;
        }
        if (activeFilters.minPrice !== '') params.minPrice = activeFilters.minPrice;
        if (activeFilters.maxPrice !== '') params.maxPrice = activeFilters.maxPrice;

        const res = await apiClient.get<EventItem[]>('/events/search', { params });
        setEvents(res.data);
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load events'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEvents(filters);
    }, 180);
    return () => clearTimeout(timer);
  }, [filters, fetchEvents]);

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    }).format(new Date(iso));

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-[#0F172A]">Upcoming Events</h1>
        <p className="text-sm text-[#475569] mt-1">
          Discover concerts, conferences, sports, and theatre performances with live seat availability.
        </p>
      </div>

      <SearchFilterBar
        filters={filters}
        onChange={setFilters}
        onClear={() => setFilters(INITIAL_FILTERS)}
      />

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-60 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] animate-pulse"
            />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-[#E2E8F0] rounded-lg bg-[#F8FAFC]">
          <p className="text-sm font-medium text-[#0F172A]">No matching events found</p>
          <p className="text-xs text-[#475569] mt-1">
            Try adjusting your search keyword, category, date range, or price filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.map((ev) => {
            const isPast = new Date(ev.dateTime) <= new Date();
            const isSoldOut = ev.seatsAvailable === 0;
            const disabled = isPast || isSoldOut;

            return (
              <article
                key={ev.id}
                className="flex flex-col justify-between bg-white border border-[#E2E8F0] rounded-lg p-5 hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-[#F8FAFC] text-[#475569] border border-[#E2E8F0] tabular-nums">
                      {ev.eventCode}
                    </span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium capitalize bg-indigo-50 text-[#1D4ED8] border border-indigo-100">
                      {ev.category}
                    </span>
                  </div>

                  <h2 className="text-base font-semibold text-[#0F172A] leading-snug mb-3">
                    {ev.name}
                  </h2>

                  <div className="space-y-1.5 text-xs text-[#475569]">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">{ev.venue}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      <span>{formatDate(ev.dateTime)}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-3">
                  <div>
                    <div className="text-base font-semibold text-[#0F172A] tabular-nums">
                      ${ev.ticketPrice.toFixed(2)}
                    </div>
                    <div
                      className={`text-xs tabular-nums ${
                        isSoldOut ? 'text-red-600 font-medium' : 'text-[#475569]'
                      }`}
                    >
                      {isSoldOut ? 'Sold Out' : `${ev.seatsAvailable} seats left`}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => setSelectedEvent(ev)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-medium transition-colors ${
                      disabled
                        ? 'bg-slate-100 text-slate-400 border border-[#E2E8F0] cursor-not-allowed'
                        : 'bg-[#1D4ED8] hover:bg-indigo-800 text-white'
                    }`}
                  >
                    <Ticket className="w-3.5 h-3.5" />
                    <span>{isPast ? 'Event Started' : isSoldOut ? 'Sold Out' : 'Book'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selectedEvent && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 max-w-md w-full">
            <p className="text-sm text-[#475569]">
              Selected: <strong>{selectedEvent.name}</strong>
            </p>
            <button
              type="button"
              onClick={() => setSelectedEvent(null)}
              className="mt-4 px-3 py-1.5 text-xs border border-[#E2E8F0] rounded-md"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
