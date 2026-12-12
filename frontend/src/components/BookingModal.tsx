import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Minus, Plus, X } from 'lucide-react';
import { apiClient, getApiErrorMessage } from '../api/client';
import { BookingItem, EventItem } from '../types';

interface BookingModalProps {
  event: EventItem;
  onClose: () => void;
  onBooked: (updatedSeats: number) => void;
}

export function BookingModal({ event, onClose, onBooked }: BookingModalProps) {
  const [tickets, setTickets] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<BookingItem | null>(null);

  const totalPrice = (event.ticketPrice * tickets).toFixed(2);

  const handleConfirm = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const res = await apiClient.post<BookingItem>(`/events/${event.id}/book`, { tickets });
      setConfirmedBooking(res.data);
      onBooked(event.seatsAvailable - tickets);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to complete booking'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
    >
      <div className="bg-white border border-[#E2E8F0] rounded-xl max-w-md w-full p-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
          <div>
            <span className="inline-block text-[11px] font-medium px-2 py-0.5 rounded bg-[#F8FAFC] text-[#475569] border border-[#E2E8F0] mb-1.5">
              {event.eventCode}
            </span>
            <h2 id="booking-modal-title" className="text-lg font-semibold text-[#0F172A]">
              {confirmedBooking ? 'Booking Confirmed' : 'Reserve Tickets'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-md text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {confirmedBooking ? (
          <div className="py-5 space-y-4">
            <div className="flex items-start gap-3 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium">Your seats are reserved for {event.name}.</p>
                <p className="text-xs text-emerald-800 mt-1 tabular-nums">
                  {confirmedBooking.tickets} ticket(s) &middot; Total paid: $
                  {confirmedBooking.totalPrice.toFixed(2)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-[#475569] hover:text-[#0F172A] border border-[#E2E8F0] rounded-md"
              >
                Back to Events
              </button>
              <Link
                to="/bookings"
                className="px-4 py-2 text-sm font-medium bg-[#1D4ED8] hover:bg-indigo-800 text-white rounded-md"
              >
                View My Bookings
              </Link>
            </div>
          </div>
        ) : (
          <div className="py-5 space-y-5">
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3.5 text-sm">
              <p className="font-medium text-[#0F172A]">{event.name}</p>
              <p className="text-xs text-[#475569] mt-0.5">{event.venue}</p>
              <div className="mt-2.5 flex items-center justify-between text-xs text-[#475569] tabular-nums">
                <span>Price per ticket: ${event.ticketPrice.toFixed(2)}</span>
                <span>{event.seatsAvailable} available</span>
              </div>
            </div>

            {error && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-[#0F172A]">Ticket quantity</span>
              <div className="inline-flex items-center border border-[#E2E8F0] rounded-md bg-white">
                <button
                  type="button"
                  aria-label="Decrease tickets"
                  disabled={tickets <= 1 || submitting}
                  onClick={() => setTickets((t) => Math.max(1, t - 1))}
                  className="p-2 text-[#475569] hover:text-[#0F172A] disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold text-[#0F172A] tabular-nums">
                  {tickets}
                </span>
                <button
                  type="button"
                  aria-label="Increase tickets"
                  disabled={tickets >= event.seatsAvailable || submitting}
                  onClick={() => setTickets((t) => Math.min(event.seatsAvailable, t + 1))}
                  className="p-2 text-[#475569] hover:text-[#0F172A] disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0]">
              <span className="text-sm text-[#475569]">Total</span>
              <span className="text-xl font-semibold text-[#0F172A] tabular-nums">
                ${totalPrice}
              </span>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="px-4 py-2 text-sm font-medium text-[#475569] hover:text-[#0F172A] border border-[#E2E8F0] rounded-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={submitting}
                className="px-4 py-2 text-sm font-medium bg-[#1D4ED8] hover:bg-indigo-800 disabled:opacity-60 text-white rounded-md"
              >
                {submitting ? 'Confirming...' : 'Confirm Booking'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

