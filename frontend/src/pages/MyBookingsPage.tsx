import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Ticket, XCircle } from 'lucide-react';
import { apiClient, getApiErrorMessage } from '../api/client';
import { BookingItem } from '../types';

export function MyBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiClient.get<BookingItem[]>('/bookings/me');
      setBookings(res.data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load bookings'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancelBooking = async (bookingId: string) => {
    setCancellingId(bookingId);
    setError(null);
    try {
      const res = await apiClient.post<BookingItem>(`/bookings/${bookingId}/cancel`);
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? res.data : b)));
      setConfirmCancelId(null);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to cancel booking'));
    } finally {
      setCancellingId(null);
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
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#0F172A]">My Bookings</h1>
          <p className="text-sm text-[#475569] mt-1">
            Review your confirmed reservations and cancellation history.
          </p>
        </div>
        <Link
          to="/events"
          className="px-3.5 py-2 text-xs font-medium text-[#0F172A] bg-[#F8FAFC] hover:bg-slate-100 border border-[#E2E8F0] rounded-md"
        >
          Browse Events
        </Link>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-32 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] animate-pulse" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-[#E2E8F0] rounded-lg bg-[#F8FAFC]">
          <Ticket className="w-8 h-8 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-medium text-[#0F172A]">No bookings yet</p>
          <p className="text-xs text-[#475569] mt-1 mb-4">
            Reserve tickets from the upcoming events catalog to see them here.
          </p>
          <Link
            to="/events"
            className="inline-flex items-center px-4 py-2 text-xs font-medium bg-[#1D4ED8] text-white rounded-md hover:bg-indigo-800"
          >
            Explore Events
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const eventStarted = new Date(booking.event.dateTime) <= new Date();
            const canCancel = booking.status === 'CONFIRMED' && !eventStarted;

            return (
              <article
                key={booking.id}
                className="bg-white border border-[#E2E8F0] rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#F8FAFC] text-[#475569] border border-[#E2E8F0] tabular-nums">
                      {booking.event.eventCode}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                        booking.status === 'CONFIRMED'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-100 text-[#475569] border-[#E2E8F0]'
                      }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <h2 className="text-base font-semibold text-[#0F172A]">{booking.event.name}</h2>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#475569]">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {booking.event.venue}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {formatDate(booking.event.dateTime)}
                    </span>
                  </div>

                  <p className="text-xs text-[#475569]">
                    Booked on {formatDate(booking.bookedAt)}
                  </p>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#E2E8F0]">
                  <div className="text-left sm:text-right">
                    <div className="text-base font-semibold text-[#0F172A] tabular-nums">
                      ${booking.totalPrice.toFixed(2)}
                    </div>
                    <div className="text-xs text-[#475569] tabular-nums">
                      {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}
                    </div>
                  </div>

                  {canCancel && (
                    <div>
                      {confirmCancelId === booking.id ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={cancellingId === booking.id}
                            onClick={() => handleCancelBooking(booking.id)}
                            className="px-2.5 py-1.5 text-xs font-medium bg-red-600 hover:bg-red-700 text-white rounded-md"
                          >
                            {cancellingId === booking.id ? 'Cancelling...' : 'Confirm Cancel'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(null)}
                            className="px-2.5 py-1.5 text-xs font-medium text-[#475569] border border-[#E2E8F0] rounded-md"
                          >
                            Keep
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(booking.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 bg-white hover:bg-red-50 border border-red-200 rounded-md transition-colors"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Cancel Booking</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}

