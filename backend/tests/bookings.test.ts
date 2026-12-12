import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import app from '../src/app';

const prisma = new PrismaClient();

async function registerUser(role: 'USER' | 'ADMIN', email: string) {
  const res = await request(app).post('/api/auth/register').send({
    name: email.split('@')[0],
    email,
    password: 'Password123!',
    role
  });
  return { token: res.body.token as string, userId: res.body.user.id as string };
}

const futureDate = (days: number) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);
const pastDate = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);

describe('Bookings & Seats API', () => {
  let adminToken: string;
  let userToken: string;
  let otherUserToken: string;
  let upcomingEventId: string;
  let pastEventId: string;

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    const admin = await registerUser('ADMIN', 'admin@book.com');
    const user = await registerUser('USER', 'user@book.com');
    const other = await registerUser('USER', 'other@book.com');

    adminToken = admin.token;
    userToken = user.token;
    otherUserToken = other.token;

    const upcoming = await prisma.event.create({
      data: {
        eventCode: 'BOOK-01',
        name: 'Upcoming Concert',
        venue: 'City Hall',
        category: 'concert',
        dateTime: futureDate(10),
        ticketPrice: 50,
        seatsAvailable: 5
      }
    });
    upcomingEventId = upcoming.id;

    const past = await prisma.event.create({
      data: {
        eventCode: 'PAST-01',
        name: 'Past Concert',
        venue: 'Old Hall',
        category: 'concert',
        dateTime: pastDate(2),
        ticketPrice: 40,
        seatsAvailable: 10
      }
    });
    pastEventId = past.id;
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('POST /api/events/:id/book', () => {
    it('books tickets transactionally, snapshots totalPrice, and decrements seatsAvailable', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 3 });

      expect(res.status).toBe(201);
      expect(res.body.tickets).toBe(3);
      expect(res.body.totalPrice).toBe(150);
      expect(res.body.status).toBe('CONFIRMED');

      const event = await prisma.event.findUnique({ where: { id: upcomingEventId } });
      expect(event?.seatsAvailable).toBe(2);
    });

    it('rejects 0, negative, or decimal ticket counts with 400 without modifying seats', async () => {
      for (const badTickets of [0, -2, 1.5]) {
        const res = await request(app)
          .post(`/api/events/${upcomingEventId}/book`)
          .set('Authorization', `Bearer ${userToken}`)
          .send({ tickets: badTickets });
        expect(res.status).toBe(400);
      }

      const event = await prisma.event.findUnique({ where: { id: upcomingEventId } });
      expect(event?.seatsAvailable).toBe(5);
    });

    it('rejects booking more tickets than seatsAvailable with 400 without modifying seats', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 6 });

      expect(res.status).toBe(400);
      const event = await prisma.event.findUnique({ where: { id: upcomingEventId } });
      expect(event?.seatsAvailable).toBe(5);
    });

    it('rejects booking a past event with 400', async () => {
      const res = await request(app)
        .post(`/api/events/${pastEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });

      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('allows ADMIN to atomically increment seatsAvailable', async () => {
      const res = await request(app)
        .post(`/api/events/${upcomingEventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 10 });

      expect(res.status).toBe(200);
      expect(res.body.seatsAvailable).toBe(15);
    });

    it('rejects non-admin USER with 403 and invalid seat counts with 400', async () => {
      const userRes = await request(app)
        .post(`/api/events/${upcomingEventId}/add-seats`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ seats: 5 });
      expect(userRes.status).toBe(403);

      const badRes = await request(app)
        .post(`/api/events/${upcomingEventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 0 });
      expect(badRes.status).toBe(400);
    });
  });

  describe('GET /api/bookings/me & POST /api/bookings/:id/cancel', () => {
    it('returns logged-in user bookings ordered by bookedAt desc with nested event', async () => {
      await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });

      await new Promise((r) => setTimeout(r, 20));

      await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      const res = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
      expect(res.body[0].tickets).toBe(2);
      expect(res.body[1].tickets).toBe(1);
      expect(res.body[0].event.eventCode).toBe('BOOK-01');
    });

    it('cancels a booking transactionally and restores seatsAvailable', async () => {
      const bookRes = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 3 });

      const bookingId = bookRes.body.id;

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(cancelRes.status).toBe(200);
      expect(cancelRes.body.status).toBe('CANCELLED');

      const event = await prisma.event.findUnique({ where: { id: upcomingEventId } });
      expect(event?.seatsAvailable).toBe(5);
    });

    it('rejects cancelling another user booking (403) or already cancelled booking (400)', async () => {
      const bookRes = await request(app)
        .post(`/api/events/${upcomingEventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 });

      const bookingId = bookRes.body.id;

      const forbiddenRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${otherUserToken}`);
      expect(forbiddenRes.status).toBe(403);

      await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      const doubleCancelRes = await request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);
      expect(doubleCancelRes.status).toBe(400);
    });

    it('rejects cancelling a booking for an event that has already started (400)', async () => {
      const user = await prisma.user.findUnique({ where: { email: 'user@book.com' } });
      const booking = await prisma.booking.create({
        data: {
          userId: user!.id,
          eventId: pastEventId,
          tickets: 2,
          totalPrice: 80,
          status: 'CONFIRMED'
        }
      });

      const res = await request(app)
        .post(`/api/bookings/${booking.id}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(400);
    });
  });
});

