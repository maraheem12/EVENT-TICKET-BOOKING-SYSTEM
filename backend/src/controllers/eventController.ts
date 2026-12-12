import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { eventService } from '../services/eventService';

const createEventSchema = z.object({
  eventCode: z.string().trim().min(1, 'Event code is required'),
  name: z.string().trim().min(1, 'Event name is required'),
  venue: z.string().trim().min(1, 'Venue is required'),
  category: z.string().trim().min(1, 'Category is required'),
  dateTime: z.coerce.date({ invalid_type_error: 'Valid dateTime is required' }),
  ticketPrice: z.number().nonnegative('Ticket price must be non-negative'),
  seatsAvailable: z.number().int('Seats must be a whole integer').nonnegative('Seats must be non-negative')
});

const updateEventSchema = createEventSchema.partial();

const searchQuerySchema = z.object({
  name: z.string().trim().optional(),
  venue: z.string().trim().optional(),
  category: z.string().trim().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional()
});

export const eventController = {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const input = createEventSchema.parse(req.body);
      const created = await eventService.createEvent(input);
      res.status(201).json(created);
    } catch (err) {
      next(err);
    }
  },

  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const includePast = req.query.includePast === 'true' && req.user?.role === 'ADMIN';
      const events = await eventService.listEvents(includePast);
      res.status(200).json(events);
    } catch (err) {
      next(err);
    }
  },

  async search(req: Request, res: Response, next: NextFunction) {
    try {
      const filters = searchQuerySchema.parse(req.query);
      const events = await eventService.searchEvents(filters);
      res.status(200).json(events);
    } catch (err) {
      next(err);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const input = updateEventSchema.parse(req.body);
      const updated = await eventService.updateEvent(req.params.id, input);
      res.status(200).json(updated);
    } catch (err) {
      next(err);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await eventService.deleteEvent(req.params.id);
      res.status(200).json({ message: 'Event deleted successfully' });
    } catch (err) {
      next(err);
    }
  }
};

