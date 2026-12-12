import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { bookingService } from '../services/bookingService';

const bookTicketsSchema = z.object({
  tickets: z.number().int('Tickets must be a whole integer').min(1, 'Must book at least 1 ticket')
});

const addSeatsSchema = z.object({
  seats: z.number().int('Seats must be a whole integer').min(1, 'Must add at least 1 seat')
});

export const bookingController = {
  async book(req: Request, res: Response, next: NextFunction) {
    try {
      const { tickets } = bookTicketsSchema.parse(req.body);
      const booking = await bookingService.bookTickets(req.user!.id, req.params.id, tickets);
      res.status(201).json(booking);
    } catch (err) {
      next(err);
    }
  },

  async addSeats(req: Request, res: Response, next: NextFunction) {
    try {
      const { seats } = addSeatsSchema.parse(req.body);
      const event = await bookingService.addSeats(req.params.id, seats);
      res.status(200).json(event);
    } catch (err) {
      next(err);
    }
  },

  async myBookings(req: Request, res: Response, next: NextFunction) {
    try {
      const bookings = await bookingService.getUserBookings(req.user!.id);
      res.status(200).json(bookings);
    } catch (err) {
      next(err);
    }
  },

  async cancel(req: Request, res: Response, next: NextFunction) {
    try {
      const cancelled = await bookingService.cancelBooking(req.user!.id, req.params.id);
      res.status(200).json(cancelled);
    } catch (err) {
      next(err);
    }
  }
};
