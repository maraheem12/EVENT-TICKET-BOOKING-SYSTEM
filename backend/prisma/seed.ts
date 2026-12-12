import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const userPasswordHash = await bcrypt.hash('User@123', 10);

  await prisma.user.upsert({
    where: { email: 'admin@eventbook.com' },
    update: {},
    create: {
      name: 'EventBook Admin',
      email: 'admin@eventbook.com',
      passwordHash: adminPasswordHash,
      role: 'ADMIN'
    }
  });

  await prisma.user.upsert({
    where: { email: 'user@eventbook.com' },
    update: {},
    create: {
      name: 'Alex Morgan',
      email: 'user@eventbook.com',
      passwordHash: userPasswordHash,
      role: 'USER'
    }
  });

  const now = new Date();
  const daysFromNow = (days: number, hour = 19) => {
    const d = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    d.setHours(hour, 0, 0, 0);
    return d;
  };

  const events = [
    {
      eventCode: 'CON-2026-01',
      name: 'Midnight Symphony Orchestra',
      venue: 'Royal Albert Hall, London',
      category: 'concert',
      dateTime: daysFromNow(7, 20),
      ticketPrice: 95.0,
      seatsAvailable: 120
    },
    {
      eventCode: 'CNF-2026-02',
      name: 'Global Systems Engineering Summit',
      venue: 'Moscone Center, San Francisco',
      category: 'conference',
      dateTime: daysFromNow(14, 9),
      ticketPrice: 299.0,
      seatsAvailable: 85
    },
    {
      eventCode: 'SPT-2026-03',
      name: 'Champions Invitational Finals',
      venue: 'Wembley Stadium, London',
      category: 'sports',
      dateTime: daysFromNow(21, 18),
      ticketPrice: 145.0,
      seatsAvailable: 250
    },
    {
      eventCode: 'THT-2026-04',
      name: 'The Glass Menagerie Revival',
      venue: 'Lyceum Theatre, New York',
      category: 'theatre',
      dateTime: daysFromNow(28, 19),
      ticketPrice: 110.0,
      seatsAvailable: 45
    },
    {
      eventCode: 'CON-2026-05',
      name: 'Acoustic Sessions: Nordic Folk',
      venue: 'Harpa Concert Hall, Reykjavik',
      category: 'concert',
      dateTime: daysFromNow(35, 20),
      ticketPrice: 75.0,
      seatsAvailable: 0 // Sold out event
    },
    {
      eventCode: 'CNF-2026-06',
      name: 'Frontend Architecture Forum',
      venue: 'Station Berlin, Berlin',
      category: 'conference',
      dateTime: daysFromNow(42, 10),
      ticketPrice: 180.0,
      seatsAvailable: 60
    },
    {
      eventCode: 'SPT-2026-07',
      name: 'Metro City Marathon Expo & Gala',
      venue: 'McCormick Place, Chicago',
      category: 'sports',
      dateTime: daysFromNow(50, 17),
      ticketPrice: 55.0,
      seatsAvailable: 180
    },
    {
      eventCode: 'THT-2026-08',
      name: 'Winter Solstice Chamber Gala',
      venue: 'Sydney Opera House, Sydney',
      category: 'theatre',
      dateTime: daysFromNow(-5, 19), // Past event
      ticketPrice: 130.0,
      seatsAvailable: 25
    }
  ];

  for (const event of events) {
    await prisma.event.upsert({
      where: { eventCode: event.eventCode },
      update: {},
      create: event
    });
  }

  console.log('Seeded database with admin, standard user, and 8 events.');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

