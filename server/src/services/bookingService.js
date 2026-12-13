const Booking = require('../models/Booking');
const Waitlist = require('../models/Waitlist');
const AppError = require('../utils/AppError');
const {
  reserveSeatsAndCreateBooking,
  releaseSeatsInEvent,
} = require('./seatReservationService');
const { promoteWaitlistForEvent } = require('./waitlistService');

async function bookTickets({ eventId, userId, tickets, seatIds }) {
  const { booking } = await reserveSeatsAndCreateBooking({
    eventId,
    userId,
    tickets,
    seatIds,
    bookingSource: 'direct',
  });

  // If user was waiting on the waitlist for this event and managed to book directly, close their waiting entry
  await Waitlist.updateMany(
    { event: eventId, user: userId, status: 'waiting' },
    { $set: { status: 'cancelled' } }
  );

  return Booking.findById(booking._id).populate(
    'event',
    'eventCode name venue category dateTime ticketPrice vipPrice seatsAvailable accentColor'
  );
}

async function getMyBookings(userId) {
  return Booking.find({ user: userId })
    .populate(
      'event',
      'eventCode name venue category dateTime ticketPrice vipPrice seatsAvailable totalSeats accentColor'
    )
    .sort({ createdAt: -1 })
    .lean();
}

async function cancelBooking({ bookingId, userId }) {
  const existing = await Booking.findById(bookingId).populate('event');
  if (!existing) {
    throw new AppError('Booking not found.', 404);
  }

  if (String(existing.user) !== String(userId)) {
    throw new AppError('You are only allowed to cancel your own bookings.', 403);
  }

  if (existing.status === 'cancelled') {
    throw new AppError('This booking has already been cancelled.', 400);
  }

  if (!existing.event) {
    throw new AppError('Associated event no longer exists.', 404);
  }

  if (new Date(existing.event.dateTime) <= new Date()) {
    throw new AppError('Cannot cancel a booking after the event has already started.', 400);
  }

  if (existing.checkedIn) {
    throw new AppError('Cannot cancel a ticket that has already been checked in.', 400);
  }

  const cancelledBooking = await Booking.findOneAndUpdate(
    { _id: bookingId, user: userId, status: 'confirmed' },
    { $set: { status: 'cancelled', cancelledAt: new Date() } },
    { returnDocument: 'after' }
  ).populate(
    'event',
    'eventCode name venue category dateTime ticketPrice vipPrice seatsAvailable accentColor'
  );

  if (!cancelledBooking) {
    throw new AppError('This booking has already been cancelled.', 400);
  }

  await releaseSeatsInEvent({
    eventId: existing.event._id,
    tickets: existing.tickets,
    seatIds: existing.seatIds,
  });

  const promotions = await promoteWaitlistForEvent(existing.event._id);

  return {
    booking: cancelledBooking,
    promotedCount: promotions.length,
    promotions,
  };
}

module.exports = {
  bookTickets,
  getMyBookings,
  cancelBooking,
};
