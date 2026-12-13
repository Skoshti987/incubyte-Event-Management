const mongoose = require('mongoose');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const AppError = require('../utils/AppError');
const { generateBookingCode, signQrPayload, generateQrDataUrl } = require('../utils/qr');

function pickBestAvailableSeats(seats, count) {
  const available = seats.filter((s) => s.status === 'available');
  if (available.length < count) return null;

  // Group available seats by row to prefer contiguous seats in the same row
  const byRow = new Map();
  for (const seat of available) {
    if (!byRow.has(seat.row)) byRow.set(seat.row, []);
    byRow.get(seat.row).push(seat);
  }

  for (const rowSeats of byRow.values()) {
    rowSeats.sort((a, b) => a.number - b.number);
    for (let i = 0; i <= rowSeats.length - count; i += 1) {
      let contiguous = true;
      for (let j = 1; j < count; j += 1) {
        if (rowSeats[i + j].number !== rowSeats[i + j - 1].number + 1) {
          contiguous = false;
          break;
        }
      }
      if (contiguous) {
        return rowSeats.slice(i, i + count);
      }
    }
  }

  return available.slice(0, count);
}

async function reserveSeatsAndCreateBooking({
  eventId,
  userId,
  tickets,
  seatIds = null,
  bookingSource = 'direct',
}) {
  const ticketCount = Number(tickets);
  if (!Number.isInteger(ticketCount) || ticketCount < 1) {
    throw new AppError('Number of tickets must be a whole number of at least 1.', 400);
  }

  const event = await Event.findById(eventId).lean();
  if (!event) {
    throw new AppError('Event not found.', 404);
  }

  const now = new Date();
  if (new Date(event.dateTime) <= now) {
    throw new AppError('Cannot book tickets for an event that has already started or passed.', 400);
  }

  if (event.seatsAvailable < ticketCount) {
    throw new AppError(
      `Only ${event.seatsAvailable} seat(s) available, cannot book ${ticketCount} ticket(s).`,
      400
    );
  }

  const layoutSeats = event.seatLayout?.seats || [];
  let chosenSeats = [];

  if (Array.isArray(seatIds) && seatIds.length > 0) {
    const normalizedIds = [...new Set(seatIds.map((s) => String(s).trim().toUpperCase()))];
    if (normalizedIds.length !== ticketCount) {
      throw new AppError(
        `Please select exactly ${ticketCount} unique seat(s). Received ${normalizedIds.length}.`,
        400
      );
    }

    const seatMap = new Map(layoutSeats.map((s) => [s.seatId, s]));
    for (const sid of normalizedIds) {
      const seat = seatMap.get(sid);
      if (!seat) {
        throw new AppError(`Seat '${sid}' does not exist in this event's seating layout.`, 400);
      }
      if (seat.status !== 'available') {
        throw new AppError(`Seat '${sid}' is already booked.`, 409);
      }
      chosenSeats.push(seat);
    }
  } else if (layoutSeats.length >= ticketCount) {
    const picked = pickBestAvailableSeats(layoutSeats, ticketCount);
    if (!picked) {
      throw new AppError('Not enough available seats in the seating layout.', 400);
    }
    chosenSeats = picked;
  }

  const chosenSeatIds = chosenSeats.map((s) => s.seatId);

  const query = {
    _id: eventId,
    dateTime: { $gt: now },
    seatsAvailable: { $gte: ticketCount },
  };

  const update = {
    $inc: { seatsAvailable: -ticketCount },
  };

  const options = { returnDocument: 'after' };

  if (chosenSeatIds.length > 0) {
    query['seatLayout.seats'] = {
      $all: chosenSeatIds.map((sid) => ({
        $elemMatch: { seatId: sid, status: 'available' },
      })),
    };
    update.$set = { 'seatLayout.seats.$[seat].status': 'booked' };
    options.arrayFilters = [{ 'seat.seatId': { $in: chosenSeatIds } }];
  }

  const updatedEvent = await Event.findOneAndUpdate(query, update, options);
  if (!updatedEvent) {
    throw new AppError(
      'Selected seats or requested quantity are no longer available. Please try again.',
      409
    );
  }

  let totalPrice = 0;
  if (chosenSeats.length > 0) {
    const vipRate = event.vipPrice ?? event.ticketPrice;
    totalPrice = chosenSeats.reduce(
      (sum, seat) => sum + (seat.tier === 'VIP' ? vipRate : event.ticketPrice),
      0
    );
  } else {
    totalPrice = event.ticketPrice * ticketCount;
  }

  const bookingId = new mongoose.Types.ObjectId();
  const bookingCode = generateBookingCode();
  const qrToken = signQrPayload({
    bookingCode,
    bookingId,
    eventId: event._id,
  });
  const qrDataUrl = await generateQrDataUrl(qrToken);

  try {
    const booking = await Booking.create({
      _id: bookingId,
      bookingCode,
      user: userId,
      event: event._id,
      tickets: ticketCount,
      seatIds: chosenSeatIds,
      totalPrice,
      status: 'confirmed',
      bookingSource,
      qrToken,
      qrDataUrl,
    });

    return { booking, event: updatedEvent };
  } catch (err) {
    // Rollback seat lock if booking document persistence fails
    await releaseSeatsInEvent({
      eventId: event._id,
      tickets: ticketCount,
      seatIds: chosenSeatIds,
    });
    throw err;
  }
}

async function releaseSeatsInEvent({ eventId, tickets, seatIds = [] }) {
  const update = {
    $inc: { seatsAvailable: tickets },
  };
  const options = { returnDocument: 'after' };

  if (Array.isArray(seatIds) && seatIds.length > 0) {
    update.$set = { 'seatLayout.seats.$[seat].status': 'available' };
    options.arrayFilters = [{ 'seat.seatId': { $in: seatIds } }];
  }

  return Event.findByIdAndUpdate(eventId, update, options);
}

module.exports = {
  reserveSeatsAndCreateBooking,
  releaseSeatsInEvent,
};
