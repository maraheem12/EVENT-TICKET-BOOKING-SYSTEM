import { Prisma } from '@prisma/client';
import { EventSearchFilters } from '../validators/eventSchemas';

export function buildEventSearchWhere(filters: EventSearchFilters): Prisma.EventWhereInput {
  const where: Prisma.EventWhereInput = {};

  if (filters.q) {
    where.OR = [
      { name: { contains: filters.q } },
      { venue: { contains: filters.q } }
    ];
  }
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

  return where;
}

