import React, { useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { apiClient, getApiErrorMessage } from '../api/client';
import { EventItem } from '../types';

interface AdminEventModalProps {
  event?: EventItem | null;
  onClose: () => void;
  onSaved: () => void;
}

function toLocalDateTimeInput(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function AdminEventModal({ event, onClose, onSaved }: AdminEventModalProps) {
  const isEditing = Boolean(event);

  const [eventCode, setEventCode] = useState(event?.eventCode ?? '');
  const [name, setName] = useState(event?.name ?? '');
  const [venue, setVenue] = useState(event?.venue ?? '');
  const [category, setCategory] = useState(event?.category ?? 'concert');
  const [dateTime, setDateTime] = useState(toLocalDateTimeInput(event?.dateTime));
  const [ticketPrice, setTicketPrice] = useState(event ? String(event.ticketPrice) : '');
  const [seatsAvailable, setSeatsAvailable] = useState(
    event ? String(event.seatsAvailable) : ''
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!eventCode.trim() || !name.trim() || !venue.trim() || !dateTime) {
      setError('Please fill in all required event fields.');
      return;
    }

    const priceNum = Number(ticketPrice);
    const seatsNum = Number(seatsAvailable);

    if (Number.isNaN(priceNum) || priceNum < 0) {
      setError('Ticket price must be a non-negative number.');
      return;
    }
    if (!Number.isInteger(seatsNum) || seatsNum < 0) {
      setError('Seats available must be a non-negative whole integer.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        eventCode: eventCode.trim(),
        name: name.trim(),
        venue: venue.trim(),
        category,
        dateTime: new Date(dateTime).toISOString(),
        ticketPrice: priceNum,
        seatsAvailable: seatsNum
      };

      if (isEditing && event) {
        await apiClient.put(`/events/${event.id}`, payload);
      } else {
        await apiClient.post('/events', payload);
      }

      onSaved();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to save event'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-event-modal-title"
      className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
    >
      <div className="bg-white border border-[#E2E8F0] rounded-xl max-w-lg w-full p-6">
        <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0]">
          <h2 id="admin-event-modal-title" className="text-lg font-semibold text-[#0F172A]">
            {isEditing ? 'Edit Event' : 'Create Event'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-md text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="pt-5 space-y-4">
          {error && (
            <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ev-code" className="block text-xs font-medium text-[#0F172A] mb-1">
                Event Code
              </label>
              <input
                id="ev-code"
                type="text"
                value={eventCode}
                onChange={(e) => setEventCode(e.target.value)}
                placeholder="CON-2026-09"
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div>
              <label htmlFor="ev-category" className="block text-xs font-medium text-[#0F172A] mb-1">
                Category
              </label>
              <select
                id="ev-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#1D4ED8]"
              >
                <option value="concert">Concert</option>
                <option value="conference">Conference</option>
                <option value="sports">Sports</option>
                <option value="theatre">Theatre</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="ev-name" className="block text-xs font-medium text-[#0F172A] mb-1">
              Event Name
            </label>
            <input
              id="ev-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Annual Chamber Music Night"
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#1D4ED8]"
            />
          </div>

          <div>
            <label htmlFor="ev-venue" className="block text-xs font-medium text-[#0F172A] mb-1">
              Venue
            </label>
            <input
              id="ev-venue"
              type="text"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="Symphony Hall, Boston"
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#1D4ED8]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-1">
              <label htmlFor="ev-price" className="block text-xs font-medium text-[#0F172A] mb-1">
                Ticket Price ($)
              </label>
              <input
                id="ev-price"
                type="number"
                step="0.01"
                min="0"
                value={ticketPrice}
                onChange={(e) => setTicketPrice(e.target.value)}
                placeholder="85.00"
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-md tabular-nums focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div className="sm:col-span-1">
              <label htmlFor="ev-seats" className="block text-xs font-medium text-[#0F172A] mb-1">
                Seats Available
              </label>
              <input
                id="ev-seats"
                type="number"
                min="0"
                value={seatsAvailable}
                onChange={(e) => setSeatsAvailable(e.target.value)}
                placeholder="100"
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-md tabular-nums focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div className="sm:col-span-1">
              <label htmlFor="ev-datetime" className="block text-xs font-medium text-[#0F172A] mb-1">
                Date &amp; Time
              </label>
              <input
                id="ev-datetime"
                type="datetime-local"
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                className="w-full px-2.5 py-2 text-xs border border-[#E2E8F0] rounded-md focus:outline-none focus:border-[#1D4ED8]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 text-sm font-medium text-[#475569] border border-[#E2E8F0] rounded-md"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-sm font-medium bg-[#1D4ED8] hover:bg-indigo-800 disabled:opacity-60 text-white rounded-md"
            >
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

