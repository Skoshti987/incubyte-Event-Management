const Event = require('../models/Event');
const Booking = require('../models/Booking');
const Waitlist = require('../models/Waitlist');
const AppError = require('../utils/AppError');
const { buildSeatLayout, appendSeatsToLayout } = require('../utils/seatLayout');

async function attachWaitlistCounts(events) {
  if (!events.length) return events;
  const eventIds = events.map((e) => e._id);
  const counts = await Waitlist.aggregate([
    { $match: { event: { $in: eventIds }, status: 'waiting' } },
    { $group: { _id: '$event', count: { $sum: 1 }, ticketsRequested: { $sum: '$tickets' } } },
  ]);

  const map = new Map(counts.map((c) => [String(c._id), c]));
  return events.map((event) => {
    const obj = typeof event.toObject === 'function' ? event.toObject() : { ...event };
    const stat = map.get(String(obj._id));
    obj.waitlistCount = stat ? stat.count : 0;
    obj.waitlistTickets = stat ? stat.ticketsRequested : 0;
    return obj;
  });
}

async function createEvent(payload, adminId) {
  const {
    eventCode,
    name,
    description = '',
    venue,
    category,
    dateTime,
    ticketPrice,
    vipPrice,
    seatsAvailable,
    cols,
    accentColor = 'indigo',
  } = payload;

  if (!eventCode || !name || !venue || !category || !dateTime) {
    throw new AppError('eventCode, name, venue, category, and dateTime are required.', 400);
  }

  const numericPrice = Number(ticketPrice);
  const numericSeats = Number(seatsAvailable);

  if (!Number.isFinite(numericPrice) || numericPrice < 0) {
    throw new AppError('Ticket price must be a non-negative number.', 400);
  }
  if (!Number.isInteger(numericSeats) || numericSeats < 1) {
    throw new AppError('Seats available must be a whole number of at least 1.', 400);
  }

  const parsedDate = new Date(dateTime);
  if (Number.isNaN(parsedDate.getTime())) {
    throw new AppError('Invalid event dateTime.', 400);
  }

  const normalizedCode = String(eventCode).trim().toUpperCase();
  const duplicate = await Event.findOne({ eventCode: normalizedCode }).lean();
  if (duplicate) {
    throw new AppError(`Event code '${normalizedCode}' already exists.`, 409);
  }

  const seatLayout = buildSeatLayout(numericSeats, cols ? Number(cols) : undefined);

  const event = await Event.create({
    eventCode: normalizedCode,
    name: String(name).trim(),
    description: String(description).trim(),
    venue: String(venue).trim(),
    category: String(category).trim().toLowerCase(),
    dateTime: parsedDate,
    ticketPrice: numericPrice,
    vipPrice: vipPrice !== undefined && vipPrice !== '' ? Number(vipPrice) : numericPrice,
    totalSeats: numericSeats,
    seatsAvailable: numericSeats,
    seatLayout,
    accentColor,
    createdBy: adminId,
  });

  return event;
}

async function listUpcomingEvents({ includeLayout = false } = {}) {
  const projection = includeLayout ? {} : { 'seatLayout.seats': 0 };
  const events = await Event.find({ dateTime: { $gt: new Date() } }, projection)
    .sort({ dateTime: 1 })
    .lean();
  return attachWaitlistCounts(events);
}

async function listPublicHighlights(limit = 4) {
  const events = await Event.find(
    { dateTime: { $gt: new Date() } },
    {
      eventCode: 1,
      name: 1,
      venue: 1,
      category: 1,
      dateTime: 1,
      ticketPrice: 1,
      vipPrice: 1,
      totalSeats: 1,
      seatsAvailable: 1,
      accentColor: 1,
    }
  )
    .sort({ dateTime: 1 })
    .limit(limit)
    .lean();
  return attachWaitlistCounts(events);
}

async function searchEvents(query) {
  const {
    q,
    name,
    venue,
    category,
    startDate,
    endDate,
    minPrice,
    maxPrice,
    includePast,
  } = query;

  const filter = {};

  if (includePast !== 'true') {
    filter.dateTime = { $gt: new Date() };
  }

  const keyword = (q || name || '').trim();
  if (keyword) {
    const regex = new RegExp(keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { venue: regex }, { eventCode: regex }, { description: regex }];
  }

  if (venue && venue.trim()) {
    filter.venue = new RegExp(venue.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  }

  if (category && category.trim() && category.trim().toLowerCase() !== 'all') {
    filter.category = category.trim().toLowerCase();
  }

  if (startDate || endDate) {
    filter.dateTime = filter.dateTime || {};
    if (startDate) {
      const start = new Date(startDate);
      if (!Number.isNaN(start.getTime())) {
        filter.dateTime.$gte = start;
      }
    }
    if (endDate) {
      const end = new Date(endDate);
      if (!Number.isNaN(end.getTime())) {
        end.setHours(23, 59, 59, 999);
        filter.dateTime.$lte = end;
      }
    }
  }

  if (minPrice !== undefined && minPrice !== '') {
    const min = Number(minPrice);
    if (Number.isFinite(min)) {
      filter.ticketPrice = { ...(filter.ticketPrice || {}), $gte: min };
    }
  }

  if (maxPrice !== undefined && maxPrice !== '') {
    const max = Number(maxPrice);
    if (Number.isFinite(max)) {
      filter.ticketPrice = { ...(filter.ticketPrice || {}), $lte: max };
    }
  }

  const events = await Event.find(filter, { 'seatLayout.seats': 0 })
    .sort({ dateTime: 1 })
    .lean();

  return attachWaitlistCounts(events);
}

async function getEventById(id) {
  const event = await Event.findById(id).lean();
  if (!event) {
    throw new AppError('Event not found.', 404);
  }
  const [enriched] = await attachWaitlistCounts([event]);
  return enriched;
}

async function updateEvent(id, payload) {
  const event = await Event.findById(id);
  if (!event) {
    throw new AppError('Event not found.', 404);
  }

  if (payload.eventCode !== undefined) {
    const normalizedCode = String(payload.eventCode).trim().toUpperCase();
    const conflict = await Event.findOne({ eventCode: normalizedCode, _id: { $ne: id } }).lean();
    if (conflict) {
      throw new AppError(`Event code '${normalizedCode}' already exists.`, 409);
    }
    event.eventCode = normalizedCode;
  }

  if (payload.name !== undefined) event.name = String(payload.name).trim();
  if (payload.description !== undefined) event.description = String(payload.description).trim();
  if (payload.venue !== undefined) event.venue = String(payload.venue).trim();
  if (payload.category !== undefined) event.category = String(payload.category).trim().toLowerCase();
  if (payload.accentColor !== undefined) event.accentColor = payload.accentColor;

  if (payload.dateTime !== undefined) {
    const parsed = new Date(payload.dateTime);
    if (Number.isNaN(parsed.getTime())) {
      throw new AppError('Invalid event dateTime.', 400);
    }
    event.dateTime = parsed;
  }

  if (payload.ticketPrice !== undefined) {
    const price = Number(payload.ticketPrice);
    if (!Number.isFinite(price) || price < 0) {
      throw new AppError('Ticket price must be non-negative.', 400);
    }
    event.ticketPrice = price;
  }

  if (payload.vipPrice !== undefined) {
    const vip = Number(payload.vipPrice);
    if (!Number.isFinite(vip) || vip < 0) {
      throw new AppError('VIP price must be non-negative.', 400);
    }
    event.vipPrice = vip;
  }

  if (payload.seatsAvailable !== undefined) {
    const newAvail = Number(payload.seatsAvailable);
    if (!Number.isInteger(newAvail) || newAvail < 0) {
      throw new AppError('Seats available must be a whole non-negative integer.', 400);
    }
    const diff = newAvail - event.seatsAvailable;
    if (diff > 0) {
      event.seatLayout = appendSeatsToLayout(event.seatLayout, diff);
      event.totalSeats += diff;
      event.seatsAvailable = newAvail;
    } else if (diff < 0) {
      const bookedCount = (event.seatLayout?.seats || []).filter((s) => s.status === 'booked').length;
      if (newAvail + bookedCount < bookedCount) {
        throw new AppError('Cannot reduce seats below already booked count.', 400);
      }
      // Trim trailing available seats to match requested reduction
      let toRemove = Math.abs(diff);
      const keptSeats = [];
      for (let i = event.seatLayout.seats.length - 1; i >= 0; i -= 1) {
        const seat = event.seatLayout.seats[i];
        if (toRemove > 0 && seat.status === 'available') {
          toRemove -= 1;
        } else {
          keptSeats.unshift(seat);
        }
      }
      if (toRemove > 0) {
        throw new AppError('Cannot reduce seats because remaining seats are already booked.', 400);
      }
      event.seatLayout.seats = keptSeats;
      event.seatLayout.rows = keptSeats.length
        ? Math.ceil(keptSeats.length / (event.seatLayout.cols || 10))
        : 0;
      event.totalSeats = keptSeats.length;
      event.seatsAvailable = newAvail;
    }
  }

  await event.save();
  return event;
}

async function deleteEvent(id) {
  const event = await Event.findByIdAndDelete(id);
  if (!event) {
    throw new AppError('Event not found.', 404);
  }
  await Promise.all([
    Booking.deleteMany({ event: id }),
    Waitlist.deleteMany({ event: id }),
  ]);
  return event;
}

async function addSeatsRaw(id, seats) {
  const count = Number(seats);
  if (!Number.isInteger(count) || count < 1) {
    throw new AppError('Seats to add must be a whole number of at least 1.', 400);
  }

  const event = await Event.findById(id);
  if (!event) {
    throw new AppError('Event not found.', 404);
  }

  event.seatLayout = appendSeatsToLayout(event.seatLayout, count);
  event.totalSeats += count;
  event.seatsAvailable += count;
  await event.save();

  return event;
}

module.exports = {
  createEvent,
  listUpcomingEvents,
  listPublicHighlights,
  searchEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  addSeatsRaw,
};
