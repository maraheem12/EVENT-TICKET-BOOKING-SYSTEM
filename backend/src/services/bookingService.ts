import { prisma } from '../lib/prisma';
import { bookingRepository } from '../repositories/bookingRepository';
import { eventRepository } from '../repositories/eventRepository';
import { BadRequestError, ForbiddenError, NotFoundError } from '../utils/errors';

function calculateTotalPrice(ticketPrice: number, tickets: number): number {
  return Number((ticketPrice * tickets).toFixed(2));
}

export const bookingService = {
  async bookTickets(userId: string, eventId: string, tickets: number) {
    return prisma.$transaction(async (tx) => {
      const event = await tx.event.findUnique({ where: { id: eventId } });
      if (!event) {
        throw new NotFoundError('Event not found');
      }

      const now = new Date();
      if (event.dateTime <= now) {
        throw new BadRequestError('Cannot book tickets for an event that has already started');
      }

      if (event.seatsAvailable < tickets) {
        throw new BadRequestError(
          `Only ${event.seatsAvailable} seat(s) remaining for "${event.name}"`
        );
      }

      const updated = await tx.event.updateMany({
        where: {
          id: eventId,
          seatsAvailable: { gte: tickets },
          dateTime: { gt: now }
        },
        data: {
          seatsAvailable: { decrement: tickets }
        }
      });

      if (updated.count === 0) {
        throw new BadRequestError('Seats are no longer available for this booking');
      }

      return tx.booking.create({
        data: {
          userId,
          eventId,
          tickets,
          totalPrice: calculateTotalPrice(event.ticketPrice, tickets),
          status: 'CONFIRMED'
        },
        include: { event: true }
      });
    });
  },

  async addSeats(eventId: string, seats: number) {
    const existing = await eventRepository.findById(eventId);
    if (!existing) {
      throw new NotFoundError('Event not found');
    }

    return prisma.event.update({
      where: { id: eventId },
      data: {
        seatsAvailable: { increment: seats }
      }
    });
  },

  async getUserBookings(userId: string) {
    return bookingRepository.findByUserId(userId);
  },

  async cancelBooking(userId: string, bookingId: string) {
    return prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUnique({
        where: { id: bookingId },
        include: { event: true }
      });

      if (!booking) {
        throw new NotFoundError('Booking not found');
      }

      if (booking.userId !== userId) {
        throw new ForbiddenError('You can only cancel your own bookings');
      }

      if (booking.status === 'CANCELLED') {
        throw new BadRequestError('Booking is already cancelled');
      }

      if (booking.event.dateTime <= new Date()) {
        throw new BadRequestError('Cannot cancel booking for an event that has already started');
      }

      const cancelled = await tx.booking.update({
        where: { id: bookingId },
        data: { status: 'CANCELLED' },
        include: { event: true }
      });

      await tx.event.update({
        where: { id: booking.eventId },
        data: {
          seatsAvailable: { increment: booking.tickets }
        }
      });

      return cancelled;
    });
  }
};
