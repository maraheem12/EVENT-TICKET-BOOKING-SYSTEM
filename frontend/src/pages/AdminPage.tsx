import { useEffect, useState } from 'react';
import { Pencil, Plus, PlusCircle, Trash2 } from 'lucide-react';
import { apiClient, getApiErrorMessage } from '../api/client';
import { EventItem } from '../types';
import { AdminEventModal } from '../components/AdminEventModal';
import { AddSeatsModal } from '../components/AddSeatsModal';

export function AdminPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [seatsEvent, setSeatsEvent] = useState<EventItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadEvents = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get<EventItem[]>('/events', {
        params: { includePast: 'true' }
      });
      setEvents(res.data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load events'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleDelete = async (id: string) => {
    setError(null);
    try {
      await apiClient.delete(`/events/${id}`);
      setEvents((prev) => prev.filter((e) => e.id !== id));
      setDeletingId(null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to delete event'));
    }
  };

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    }).format(new Date(iso));

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#0F172A]">
            Event Management
          </h1>
          <p className="text-sm text-[#475569] mt-1">
            Create, edit, delete events, and release additional seat inventory.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-[#1D4ED8] hover:bg-indigo-800 text-white rounded-md transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Create Event</span>
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-medium text-[#475569] uppercase tracking-wider">
                <th className="py-3 px-4">Code</th>
                <th className="py-3 px-4">Event</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Date &amp; Time</th>
                <th className="py-3 px-4 text-right">Price</th>
                <th className="py-3 px-4 text-right">Seats</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-sm">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#475569]">
                    Loading events...
                  </td>
                </tr>
              ) : events.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-[#475569]">
                    No events found. Create one to get started.
                  </td>
                </tr>
              ) : (
                events.map((ev) => {
                  const isPast = new Date(ev.dateTime) <= new Date();
                  return (
                    <tr key={ev.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="py-3.5 px-4 font-mono text-xs text-[#475569] whitespace-nowrap">
                        {ev.eventCode}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-[#0F172A]">{ev.name}</div>
                        <div className="text-xs text-[#475569]">{ev.venue}</div>
                      </td>
                      <td className="py-3.5 px-4 capitalize text-xs text-[#475569]">
                        {ev.category}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#475569] whitespace-nowrap">
                        {formatDate(ev.dateTime)}
                        {isPast && (
                          <span className="ml-2 inline-block px-1.5 py-0.5 text-[10px] font-medium bg-slate-100 text-[#475569] rounded">
                            Past
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right font-medium text-[#0F172A] tabular-nums whitespace-nowrap">
                        ${ev.ticketPrice.toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4 text-right tabular-nums whitespace-nowrap">
                        <span
                          className={
                            ev.seatsAvailable === 0
                              ? 'text-red-600 font-medium'
                              : 'text-[#0F172A] font-medium'
                          }
                        >
                          {ev.seatsAvailable}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSeatsEvent(ev)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#1D4ED8] bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded"
                          >
                            <PlusCircle className="w-3.5 h-3.5" />
                            <span>Seats</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingEvent(ev)}
                            aria-label={`Edit ${ev.name}`}
                            className="p-1.5 text-[#475569] hover:text-[#0F172A] border border-[#E2E8F0] rounded"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          {deletingId === ev.id ? (
                            <button
                              type="button"
                              onClick={() => handleDelete(ev.id)}
                              className="px-2 py-1 text-xs font-medium bg-red-600 text-white rounded"
                            >
                              Confirm
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setDeletingId(ev.id)}
                              aria-label={`Delete ${ev.name}`}
                              className="p-1.5 text-red-600 hover:bg-red-50 border border-[#E2E8F0] rounded"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {(showCreateModal || editingEvent) && (
        <AdminEventModal
          event={editingEvent}
          onClose={() => {
            setShowCreateModal(false);
            setEditingEvent(null);
          }}
          onSaved={() => {
            setShowCreateModal(false);
            setEditingEvent(null);
            loadEvents();
          }}
        />
      )}

      {seatsEvent && (
        <AddSeatsModal
          event={seatsEvent}
          onClose={() => setSeatsEvent(null)}
          onAdded={() => {
            setSeatsEvent(null);
            loadEvents();
          }}
        />
      )}
    </main>
  );
}

