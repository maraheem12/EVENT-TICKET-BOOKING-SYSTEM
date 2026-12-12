import { prisma } from '../lib/prisma';

export const bookingRepository = {
  async findByIdWithEvent(id: string) {
    return prisma.booking.findUnique({
      where: { id },
      include: { event: true }
    });
  },

  async findByUserId(userId: string) {
    return prisma.booking.findMany({
      where: { userId },
      include: { event: true },
      orderBy: { bookedAt: 'desc' }
    });
  }
};

