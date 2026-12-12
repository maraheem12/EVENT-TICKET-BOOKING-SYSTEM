import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';

export interface CreateEventData {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
}

export interface UpdateEventData {
  eventCode?: string;
  name?: string;
  venue?: string;
  category?: string;
  dateTime?: Date;
  ticketPrice?: number;
  seatsAvailable?: number;
}

export const eventRepository = {
  async findById(id: string) {
    return prisma.event.findUnique({ where: { id } });
  },

  async findByEventCode(eventCode: string) {
    return prisma.event.findUnique({ where: { eventCode } });
  },

  async findUpcoming(now: Date) {
    return prisma.event.findMany({
      where: { dateTime: { gt: now } },
      orderBy: { dateTime: 'asc' }
    });
  },

  async findAll() {
    return prisma.event.findMany({
      orderBy: { dateTime: 'asc' }
    });
  },

  async search(where: Prisma.EventWhereInput) {
    return prisma.event.findMany({
      where,
      orderBy: { dateTime: 'asc' }
    });
  },

  async create(data: CreateEventData) {
    return prisma.event.create({ data });
  },

  async update(id: string, data: UpdateEventData) {
    return prisma.event.update({
      where: { id },
      data
    });
  },

  async delete(id: string) {
    return prisma.event.delete({ where: { id } });
  }
};

