const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const Waitlist = require('../models/Waitlist');
const eventService = require('../services/eventService');
const bookingService = require('../services/bookingService');
const waitlistService = require('../services/waitlistService');
const ticketService = require('../services/ticketService');

function daysFromNow(days, hour = 19, minute = 30) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d;
}

async function populateDefaultData() {
  const admin = await User.create({
    name: 'Sayali Admin',
    email: 'admin@eventflow.io',
    password: 'Admin@123',
    role: 'admin',
  });

  const alex = await User.create({
    name: 'Alex Rivera',
    email: 'alex@eventflow.io',
    password: 'User@123',
    role: 'user',
  });

  const maya = await User.create({
    name: 'Maya Lin',
    email: 'maya@eventflow.io',
    password: 'User@123',
    role: 'user',
  });

  const rohan = await User.create({
    name: 'Rohan Sharma',
    email: 'rohan@eventflow.io',
    password: 'User@123',
    role: 'user',
  });

  const priya = await User.create({
    name: 'Priya Nair',
    email: 'priya@eventflow.io',
    password: 'User@123',
    role: 'user',
  });

  const eventsData = [
    {
      eventCode: 'NEON-2027',
      name: 'Neon Horizon Synthwave Live',
      description:
        'An immersive audio-visual synthwave concert featuring holographic stage visuals, live analog synthesizers, and spatial surround sound.',
      venue: 'Starlight Arena, Bengaluru',
      category: 'concert',
      dateTime: daysFromNow(14, 20, 0),
      ticketPrice: 75,
      vipPrice: 135,
      seatsAvailable: 40,
      cols: 10,
      accentColor: 'violet',
    },
    {
      eventCode: 'CONF-AI27',
      name: 'Global AI & Distributed Systems Summit',
      description:
        'Full-day engineering conference featuring principal architect keynotes on agentic workflows, high-throughput databases, and resilient APIs.',
      venue: 'TechPark Convention Hall, Pune',
      category: 'conference',
      dateTime: daysFromNow(21, 9, 30),
      ticketPrice: 149,
      vipPrice: 229,
      seatsAvailable: 50,
      cols: 10,
      accentColor: 'cyan',
    },
    {
      eventCode: 'SPORT-FC27',
      name: 'Premier Night Championship Final',
      description:
        'Under-the-lights championship clash featuring elite athletes, halftime drone light show, and VIP pitch-side lounge access.',
      venue: 'Metro Olympic Stadium, Mumbai',
      category: 'sports',
      dateTime: daysFromNow(8, 19, 30),
      ticketPrice: 65,
      vipPrice: 125,
      seatsAvailable: 16,
      cols: 8,
      accentColor: 'emerald',
    },
    {
      eventCode: 'THTR-SOLDOUT',
      name: 'The Midnight Clockwork — Exclusive Gala',
      description:
        'Intimate black-box theatrical production accompanied by a live chamber orchestra. Limited boutique seating with active FIFO waitlist.',
      venue: 'Royal Velvet Playhouse, Delhi',
      category: 'theatre',
      dateTime: daysFromNow(6, 19, 0),
      ticketPrice: 95,
      vipPrice: 95,
      seatsAvailable: 8,
      cols: 4,
      accentColor: 'rose',
    },
    {
      eventCode: 'FEST-PULSE',
      name: 'Indie & Street Food Sunset Festival',
      description:
        'Open-air indie music showcase paired with curated artisan food stalls, acoustic sessions, and twilight stage performances.',
      venue: 'Lakeside Grounds, Hyderabad',
      category: 'festival',
      dateTime: daysFromNow(28, 17, 0),
      ticketPrice: 45,
      vipPrice: 85,
      seatsAvailable: 60,
      cols: 12,
      accentColor: 'amber',
    },
    {
      eventCode: 'WORK-TDD27',
      name: 'Hands-on Clean Architecture & TDD Lab',
      description:
        'Practical engineering workshop covering SOLID domain modeling, atomic MongoDB transactions, and production API security.',
      venue: 'Incubyte Studio Lab, Ahmedabad',
      category: 'workshop',
      dateTime: daysFromNow(11, 10, 0),
      ticketPrice: 55,
      vipPrice: 55,
      seatsAvailable: 24,
      cols: 8,
      accentColor: 'indigo',
    },
    {
      eventCode: 'CONC-JAZZ27',
      name: 'Blue Note Rooftop Jazz & Symphony',
      description:
        'Candlelit rooftop quartet performance blending classic jazz improvisation with modern string arrangements.',
      venue: 'Skyline Terrace Lounge, Mumbai',
      category: 'concert',
      dateTime: daysFromNow(17, 20, 30),
      ticketPrice: 85,
      vipPrice: 145,
      seatsAvailable: 32,
      cols: 8,
      accentColor: 'violet',
    },
    {
      eventCode: 'SPRT-APEX27',
      name: 'CyberArena Pro ESports Masters',
      description:
        'Grand finals tournament live on a 360-degree LED arena stage with pro team meet-and-greets and merch drops.',
      venue: 'Apex Indoor Dome, Chennai',
      category: 'sports',
      dateTime: daysFromNow(24, 16, 0),
      ticketPrice: 50,
      vipPrice: 99,
      seatsAvailable: 48,
      cols: 12,
      accentColor: 'emerald',
    },
    {
      eventCode: 'THTR-CYBR27',
      name: 'Echoes of Tomorrow — Sci-Fi Stage Play',
      description:
        'Critically acclaimed futuristic drama combining projection mapping, original electronic score, and dynamic stage design.',
      venue: 'Grand Opera Guild, Kolkata',
      category: 'theatre',
      dateTime: daysFromNow(33, 18, 30),
      ticketPrice: 70,
      vipPrice: 115,
      seatsAvailable: 36,
      cols: 9,
      accentColor: 'rose',
    },
  ];

  const createdEvents = [];
  for (const data of eventsData) {
    const ev = await eventService.createEvent(data, admin._id);
    createdEvents.push(ev);
  }

  // 1. NEON-2027 bookings (Alex has confirmed VIP seats, Maya & Rohan have seats)
  const alexNeonBooking = await bookingService.bookTickets({
    eventId: createdEvents[0]._id,
    userId: alex._id,
    tickets: 3,
    seatIds: ['A4', 'A5', 'A6'],
  });
  await bookingService.bookTickets({
    eventId: createdEvents[0]._id,
    userId: maya._id,
    tickets: 4,
    seatIds: ['A1', 'A2', 'B3', 'B4'],
  });
  await bookingService.bookTickets({
    eventId: createdEvents[0]._id,
    userId: rohan._id,
    tickets: 5,
    seatIds: ['B7', 'B8', 'C4', 'C5', 'C6'],
  });

  // 2. CONF-AI27 bookings (Check-in one of Alex's passes so Checked-In state is visible!)
  const alexConfBooking = await bookingService.bookTickets({
    eventId: createdEvents[1]._id,
    userId: alex._id,
    tickets: 2,
    seatIds: ['B5', 'B6'],
  });
  await ticketService.verifyAndCheckInTicket({
    token: alexConfBooking.qrToken,
    adminId: admin._id,
  });

  await bookingService.bookTickets({
    eventId: createdEvents[1]._id,
    userId: priya._id,
    tickets: 3,
    seatIds: ['A1', 'A2', 'A3'],
  });

  // 3. WORK-TDD27: Book and cancel once for Alex so Cancelled tab has history, plus promote Maya from waitlist!
  const alexTempWorkshop = await bookingService.bookTickets({
    eventId: createdEvents[5]._id,
    userId: alex._id,
    tickets: 2,
    seatIds: ['A1', 'A2'],
  });
  await bookingService.bookTickets({
    eventId: createdEvents[5]._id,
    userId: rohan._id,
    tickets: 22,
  });
  // Workshop is now temporarily sold out; Maya joins waitlist for 2 seats
  await waitlistService.joinWaitlist({
    eventId: createdEvents[5]._id,
    userId: maya._id,
    tickets: 2,
  });
  // Alex cancels -> Maya auto-promotes to a confirmed Waitlist Promoted booking!
  await bookingService.cancelBooking({
    bookingId: alexTempWorkshop._id,
    userId: alex._id,
  });

  // 4. SPORT-FC27: Leave only 3 seats left ("Filling Fast")
  await bookingService.bookTickets({
    eventId: createdEvents[2]._id,
    userId: priya._id,
    tickets: 7,
  });
  await bookingService.bookTickets({
    eventId: createdEvents[2]._id,
    userId: rohan._id,
    tickets: 6,
  });

  // 5. THTR-SOLDOUT: Sell out completely and populate a 2-person FIFO waitlist (Alex #1, Priya #2)
  await bookingService.bookTickets({
    eventId: createdEvents[3]._id,
    userId: maya._id,
    tickets: 5,
    seatIds: ['A1', 'A2', 'A3', 'A4', 'B1'],
  });
  await bookingService.bookTickets({
    eventId: createdEvents[3]._id,
    userId: rohan._id,
    tickets: 3,
    seatIds: ['B2', 'B3', 'B4'],
  });
  await waitlistService.joinWaitlist({
    eventId: createdEvents[3]._id,
    userId: alex._id,
    tickets: 2,
  });
  await waitlistService.joinWaitlist({
    eventId: createdEvents[3]._id,
    userId: priya._id,
    tickets: 1,
  });

  // 6. Additional bookings on Jazz & ESports for rich admin revenue KPIs
  await bookingService.bookTickets({
    eventId: createdEvents[6]._id,
    userId: priya._id,
    tickets: 4,
    seatIds: ['A3', 'A4', 'A5', 'A6'],
  });
  await bookingService.bookTickets({
    eventId: createdEvents[7]._id,
    userId: alex._id,
    tickets: 2,
    seatIds: ['C5', 'C6'],
  });

  return {
    admin,
    users: [alex, maya, rohan, priya],
    eventsCount: createdEvents.length,
    sampleBookingCode: alexNeonBooking.bookingCode,
  };
}

async function seed() {
  await connectDB();
  console.log('Seeding EventFlow database with rich default data...');

  await Promise.all([
    User.deleteMany({}),
    Event.deleteMany({}),
    Booking.deleteMany({}),
    Waitlist.deleteMany({}),
  ]);

  const summary = await populateDefaultData();

  console.log(`Seed complete! Created ${summary.eventsCount} events and 5 accounts.`);
  console.log('Demo Admin: admin@eventflow.io / Admin@123');
  console.log('Demo User:  alex@eventflow.io / User@123');
  console.log(`Sample QR Booking Code: ${summary.sampleBookingCode}`);
  await mongoose.disconnect();
}

if (require.main === module) {
  seed().catch(async (err) => {
    console.error('Seed error:', err);
    await mongoose.disconnect();
    process.exit(1);
  });
}

module.exports = { populateDefaultData };
