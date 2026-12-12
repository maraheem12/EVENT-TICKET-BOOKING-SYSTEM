import { eventRepository } from '../repositories/eventRepository';
import { buildEventSearchWhere } from '../utils/eventQueryBuilder';
import { ConflictError, NotFoundError } from '../utils/errors';
import {
  CreateEventInput,
  EventSearchFilters,
  UpdateEventInput
} from '../validators/eventSchemas';

export const eventService = {
  async createEvent(input: CreateEventInput) {
    const existing = await eventRepository.findByEventCode(input.eventCode);
    if (existing) {
      throw new ConflictError(`Event with code "${input.eventCode}" already exists`);
    }
    return eventRepository.create(input);
  },

  async listEvents(includePast = false) {
    if (includePast) {
      return eventRepository.findAll();
    }
    return eventRepository.findUpcoming(new Date());
  },

  async searchEvents(filters: EventSearchFilters) {
    const where = buildEventSearchWhere(filters);
    return eventRepository.search(where);
  },

  async updateEvent(id: string, input: UpdateEventInput) {
    const existing = await eventRepository.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found');
    }

    if (input.eventCode && input.eventCode !== existing.eventCode) {
      const codeOwner = await eventRepository.findByEventCode(input.eventCode);
      if (codeOwner && codeOwner.id !== id) {
        throw new ConflictError(`Event with code "${input.eventCode}" already exists`);
      }
    }

    return eventRepository.update(id, input);
  },

  async deleteEvent(id: string) {
    const existing = await eventRepository.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found');
    }
    return eventRepository.delete(id);
  }
};
