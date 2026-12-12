import React, { useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { apiClient, getApiErrorMessage } from '../api/client';
import { EventItem } from '../types';

interface AddSeatsModalProps {
  event: EventItem;
  onClose: () => void;
  onAdded: () => void;
}

export function AddSeatsModal({ event, onClose, onAdded }: AddSeatsModalProps) {
  const [seats, setSeats] = useState('10');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const seatsNum = Number(seats);
    if (!Number.isInteger(seatsNum) || seatsNum < 1) {
      setError('Please enter a whole integer of at least 1 seat.');
      return;
    }

    setSubmitting(true);
    try {
      await apiClient.post(`/events/${event.id}/add-seats`, { seats: seatsNum });
      onAdded();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to add seats'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-seats-modal-title"
      className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
    >
      <div className="bg-white border border-[#E2E8F0] rounded-xl max-w-sm w-full p-6">
        <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
          <h2 id="add-seats-modal-title" className="text-base font-semibold text-[#0F172A]">
            Add Seats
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

        <form onSubmit={handleSubmit} className="pt-4 space-y-4">
          <div className="text-xs text-[#475569]">
            <p className="font-medium text-[#0F172A]">{event.name}</p>
            <p className="mt-0.5 tabular-nums">
              Current seats available: <strong>{event.seatsAvailable}</strong>
            </p>
          </div>

          {error && (
            <div className="flex items-start gap-2 p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="add-seats-input" className="block text-xs font-medium text-[#0F172A] mb-1">
              Additional seats to release
            </label>
            <input
              id="add-seats-input"
              type="number"
              min="1"
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-md tabular-nums focus:outline-none focus:border-[#1D4ED8]"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-3.5 py-2 text-xs font-medium text-[#475569] border border-[#E2E8F0] rounded-md"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-3.5 py-2 text-xs font-medium bg-[#1D4ED8] hover:bg-indigo-800 disabled:opacity-60 text-white rounded-md"
            >
              {submitting ? 'Adding...' : 'Add Seats'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

