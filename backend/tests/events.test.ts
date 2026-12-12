import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import app from '../src/app';

const prisma = new PrismaClient();

async function registerAndGetToken(role: 'USER' | 'ADMIN', email: string) {
  const res = await request(app).post('/api/auth/register').send({
    name: role === 'ADMIN' ? 'Admin User' : 'Standard User',
    email,
    password: 'Password123!',
    role
  });
  return res.body.token as string;
}

const futureDate = (days: number) => {
  const d = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  return d.toISOString();
};

const pastDate = (days: number) => {
  const d = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return d.toISOString();
};

describe('Events API (/api/events)', () => {
  let adminToken: string;
  let userToken: string;

  beforeEach(async () => {
    await prisma.booking.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    adminToken = await registerAndGetToken('ADMIN', 'admin@test.com');
    userToken = await registerAndGetToken('USER', 'user@test.com');
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(401);
  });

  describe('POST /api/events', () => {
    it('allows ADMIN to create an event and returns 201', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'CON-101',
          name: 'Symphony Night',
          venue: 'Grand Hall',
          category: 'concert',
          dateTime: futureDate(10),
          ticketPrice: 85.5,
          seatsAvailable: 100
        });

      expect(res.status).toBe(201);
      expect(res.body.eventCode).toBe('CON-101');
      expect(res.body.seatsAvailable).toBe(100);
    });

    it('rejects non-admin USER with 403 Forbidden', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          eventCode: 'CON-102',
          name: 'Unauthorized Event',
          venue: 'Grand Hall',
          category: 'concert',
          dateTime: futureDate(10),
          ticketPrice: 50,
          seatsAvailable: 20
        });

      expect(res.status).toBe(403);
    });

    it('rejects duplicate eventCode with 409 Conflict', async () => {
      const payload = {
        eventCode: 'CON-DUP',
        name: 'First Event',
        venue: 'Hall A',
        category: 'concert',
        dateTime: futureDate(5),
        ticketPrice: 40,
        seatsAvailable: 50
      };

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      const dupRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...payload, name: 'Second Event' });

      expect(dupRes.status).toBe(409);
    });

    it('rejects negative price or negative seats with 400 Bad Request', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'BAD-01',
          name: 'Invalid Event',
          venue: 'Hall A',
          category: 'concert',
          dateTime: futureDate(5),
          ticketPrice: -10,
          seatsAvailable: -5
        });

      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/events', () => {
    it('returns only upcoming events sorted chronologically by dateTime ascending', async () => {
      await prisma.event.createMany({
        data: [
          {
            eventCode: 'PAST-01',
            name: 'Past Gala',
            venue: 'Old Hall',
            category: 'theatre',
            dateTime: new Date(pastDate(2)),
            ticketPrice: 50,
            seatsAvailable: 10
          },
          {
            eventCode: 'FUT-20',
            name: 'Later Concert',
            venue: 'Arena B',
            category: 'concert',
            dateTime: new Date(futureDate(20)),
            ticketPrice: 90,
            seatsAvailable: 100
          },
          {
            eventCode: 'FUT-05',
            name: 'Sooner Conference',
            venue: 'Center A',
            category: 'conference',
            dateTime: new Date(futureDate(5)),
            ticketPrice: 120,
            seatsAvailable: 80
          }
        ]
      });

      const res = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
      expect(res.body[0].eventCode).toBe('FUT-05');
      expect(res.body[1].eventCode).toBe('FUT-20');
    });
  });

  describe('GET /api/events/search', () => {
    beforeEach(async () => {
      await prisma.event.createMany({
        data: [
          {
            eventCode: 'SRCH-1',
            name: 'Midnight Symphony Orchestra',
            venue: 'Royal Albert Hall, London',
            category: 'concert',
            dateTime: new Date(futureDate(10)),
            ticketPrice: 100,
            seatsAvailable: 50
          },
          {
            eventCode: 'SRCH-2',
            name: 'Tech Systems Conference',
            venue: 'Moscone Center, San Francisco',
            category: 'conference',
            dateTime: new Date(futureDate(20)),
            ticketPrice: 250,
            seatsAvailable: 100
          },
          {
            eventCode: 'SRCH-3',
            name: 'City Jazz Night',
            venue: 'Blue Note, London',
            category: 'concert',
            dateTime: new Date(futureDate(30)),
            ticketPrice: 60,
            seatsAvailable: 40
          }
        ]
      });
    });

    it('filters by case-insensitive partial name and venue', async () => {
      const res = await request(app)
        .get('/api/events/search')
        .query({ name: 'symphony', venue: 'london' })
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].eventCode).toBe('SRCH-1');
    });

    it('filters by category and price range (minPrice, maxPrice)', async () => {
      const res = await request(app)
        .get('/api/events/search')
        .query({ category: 'concert', minPrice: '70', maxPrice: '150' })
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].eventCode).toBe('SRCH-1');
    });

    it('filters by date range (startDate, endDate)', async () => {
      const res = await request(app)
        .get('/api/events/search')
        .query({
          startDate: futureDate(15),
          endDate: futureDate(25)
        })
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].eventCode).toBe('SRCH-2');
    });
  });

  describe('PUT /api/events/:id', () => {
    it('allows ADMIN to update event while keeping its own eventCode', async () => {
      const created = await prisma.event.create({
        data: {
          eventCode: 'UPD-01',
          name: 'Original Name',
          venue: 'Venue A',
          category: 'sports',
          dateTime: new Date(futureDate(12)),
          ticketPrice: 70,
          seatsAvailable: 60
        }
      });

      const res = await request(app)
        .put(`/api/events/${created.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'UPD-01',
          name: 'Updated Name',
          ticketPrice: 80
        });

      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Updated Name');
      expect(res.body.ticketPrice).toBe(80);
    });

    it('rejects updating eventCode to one belonging to another event with 409', async () => {
      await prisma.event.create({
        data: {
          eventCode: 'TAKEN-01',
          name: 'Event One',
          venue: 'Venue 1',
          category: 'concert',
          dateTime: new Date(futureDate(10)),
          ticketPrice: 50,
          seatsAvailable: 30
        }
      });

      const second = await prisma.event.create({
        data: {
          eventCode: 'FREE-02',
          name: 'Event Two',
          venue: 'Venue 2',
          category: 'concert',
          dateTime: new Date(futureDate(12)),
          ticketPrice: 50,
          seatsAvailable: 30
        }
      });

      const res = await request(app)
        .put(`/api/events/${second.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ eventCode: 'TAKEN-01' });

      expect(res.status).toBe(409);
    });
  });

  describe('DELETE /api/events/:id', () => {
    it('allows ADMIN to delete an existing event and returns 404 when not found', async () => {
      const created = await prisma.event.create({
        data: {
          eventCode: 'DEL-01',
          name: 'To Delete',
          venue: 'Hall Z',
          category: 'theatre',
          dateTime: new Date(futureDate(8)),
          ticketPrice: 65,
          seatsAvailable: 40
        }
      });

      const delRes = await request(app)
        .delete(`/api/events/${created.id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(delRes.status).toBe(200);

      const missingRes = await request(app)
        .delete(`/api/events/${created.id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(missingRes.status).toBe(404);
    });
  });
});

