import { z } from 'zod';

export const createEventSchema = z.object({
  eventCode: z.string().trim().min(1, 'Event code is required'),
  name: z.string().trim().min(1, 'Event name is required'),
  venue: z.string().trim().min(1, 'Venue is required'),
  category: z.string().trim().min(1, 'Category is required'),
  dateTime: z.coerce.date({ invalid_type_error: 'Valid dateTime is required' }),
  ticketPrice: z.number().nonnegative('Ticket price must be non-negative'),
  seatsAvailable: z.number().int('Seats must be a whole integer').nonnegative('Seats must be non-negative')
});

export const updateEventSchema = createEventSchema.partial();

export const searchQuerySchema = z.object({
  q: z.string().trim().optional(),
  name: z.string().trim().optional(),
  venue: z.string().trim().optional(),
  category: z.string().trim().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional()
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type EventSearchFilters = z.infer<typeof searchQuerySchema>;

