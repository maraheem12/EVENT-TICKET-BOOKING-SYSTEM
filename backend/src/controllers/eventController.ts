import { Request, Response, NextFunction } from 'express';
import { eventService } from '../services/eventService';
import {
  createEventSchema,
  searchQuerySchema,
  updateEventSchema
} from '../validators/eventSchemas';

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
