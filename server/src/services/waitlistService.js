const Waitlist = require('../models/Waitlist');
const Event = require('../models/Event');
const AppError = require('../utils/AppError');
const { reserveSeatsAndCreateBooking } = require('./seatReservationService');

async function joinWaitlist({ eventId, userId, tickets }) {
  const ticketCount = Number(tickets);
  if (!Number.isInteger(ticketCount) || ticketCount < 1) {
    throw new AppError('Number of requested tickets must be a whole number of at least 1.', 400);
  }

  const event = await Event.findById(eventId).lean();
  if (!event) {
    throw new AppError('Event not found.', 404);
  }

  if (new Date(event.dateTime) <= new Date()) {
    throw new AppError('Cannot join waitlist for a past event.', 400);
  }

  if (event.seatsAvailable >= ticketCount) {
    throw new AppError(
      `Seats are currently available (${event.seatsAvailable} left). You can book directly without joining the waitlist.`,
      400
    );
  }

  const existing = await Waitlist.findOne({
    event: eventId,
    user: userId,
    status: 'waiting',
  });

  if (existing) {
    throw new AppError('You are already on the waitlist for this event.', 409);
  }

  const entry = await Waitlist.create({
    event: eventId,
    user: userId,
    tickets: ticketCount,
    status: 'waiting',
  });

  const position = await Waitlist.countDocuments({
    event: eventId,
    status: 'waiting',
    createdAt: { $lte: entry.createdAt },
  });

  const populated = await Waitlist.findById(entry._id)
    .populate('event', 'eventCode name venue category dateTime ticketPrice seatsAvailable')
    .lean();

  return { ...populated, position };
}

async function getMyWaitlist(userId) {
  const entries = await Waitlist.find({ user: userId })
    .populate('event', 'eventCode name venue category dateTime ticketPrice seatsAvailable accentColor')
    .populate('promotedBooking', 'bookingCode seatIds totalPrice status qrDataUrl')
    .sort({ createdAt: -1 })
    .lean();

  const waitingEntries = entries.filter((e) => e.status === 'waiting' && e.event);
  const positionMap = new Map();

  await Promise.all(
    waitingEntries.map(async (entry) => {
      const pos = await Waitlist.countDocuments({
        event: entry.event._id,
        status: 'waiting',
        createdAt: { $lte: entry.createdAt },
      });
      positionMap.set(String(entry._id), pos);
    })
  );

  return entries.map((entry) => ({
    ...entry,
    position: positionMap.get(String(entry._id)) || null,
  }));
}

async function leaveWaitlist({ waitlistId, userId }) {
  const entry = await Waitlist.findById(waitlistId);
  if (!entry) {
    throw new AppError('Waitlist entry not found.', 404);
  }

  if (String(entry.user) !== String(userId)) {
    throw new AppError('You can only remove your own waitlist entry.', 403);
  }

  if (entry.status !== 'waiting') {
    throw new AppError(`Waitlist entry is already ${entry.status}.`, 400);
  }

  entry.status = 'cancelled';
  await entry.save();
  return entry;
}

async function getEventWaitlist(eventId) {
  const event = await Event.findById(eventId).lean();
  if (!event) {
    throw new AppError('Event not found.', 404);
  }

  return Waitlist.find({ event: eventId })
    .populate('user', 'name email')
    .populate('promotedBooking', 'bookingCode seatIds')
    .sort({ createdAt: 1 })
    .lean();
}

async function promoteWaitlistForEvent(eventId) {
  const promotions = [];
  const queue = await Waitlist.find({ event: eventId, status: 'waiting' })
    .sort({ createdAt: 1 })
    .populate('user', 'name email');

  for (const entry of queue) {
    const freshEvent = await Event.findById(eventId).lean();
    if (!freshEvent || new Date(freshEvent.dateTime) <= new Date()) {
      break;
    }
    if (freshEvent.seatsAvailable <= 0) {
      break;
    }
    if (entry.tickets > freshEvent.seatsAvailable) {
      continue;
    }

    try {
      const { booking } = await reserveSeatsAndCreateBooking({
        eventId,
        userId: entry.user._id || entry.user,
        tickets: entry.tickets,
        bookingSource: 'waitlist',
      });

      entry.status = 'promoted';
      entry.promotedBooking = booking._id;
      entry.promotedAt = new Date();
      await entry.save();

      promotions.push({
        waitlistId: entry._id,
        user: entry.user,
        tickets: entry.tickets,
        bookingCode: booking.bookingCode,
        seatIds: booking.seatIds,
      });
    } catch {
      // If reservation failed due to concurrent request, stop or continue safely
      continue;
    }
  }

  return promotions;
}

module.exports = {
  joinWaitlist,
  getMyWaitlist,
  leaveWaitlist,
  getEventWaitlist,
  promoteWaitlistForEvent,
};
