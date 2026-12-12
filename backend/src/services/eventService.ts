import { Prisma } from '@prisma/client';
import { eventRepository } from '../repositories/eventRepository';
import { ConflictError, NotFoundError } from '../utils/errors';

export interface EventSearchFilters {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: number;
  maxPrice?: number;
}

export const eventService = {
  async createEvent(input: {
    eventCode: string;
    name: string;
    venue: string;
    category: string;
    dateTime: Date;
    ticketPrice: number;
    seatsAvailable: number;
  }) {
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
    const where: Prisma.EventWhereInput = {};

    if (filters.name) {
      where.name = { contains: filters.name };
    }
    if (filters.venue) {
      where.venue = { contains: filters.venue };
    }
    if (filters.category) {
      where.category = filters.category;
    }

    if (filters.startDate || filters.endDate) {
      where.dateTime = {};
      if (filters.startDate) {
        where.dateTime.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.dateTime.lte = new Date(filters.endDate);
      }
    }

    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      where.ticketPrice = {};
      if (filters.minPrice !== undefined) {
        where.ticketPrice.gte = filters.minPrice;
      }
      if (filters.maxPrice !== undefined) {
        where.ticketPrice.lte = filters.maxPrice;
      }
    }

    return eventRepository.search(where);
  },

  async updateEvent(
    id: string,
    input: {
      eventCode?: string;
      name?: string;
      venue?: string;
      category?: string;
      dateTime?: Date;
      ticketPrice?: number;
      seatsAvailable?: number;
    }
  ) {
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

