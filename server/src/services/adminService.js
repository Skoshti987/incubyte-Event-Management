const Event = require('../models/Event');
const Booking = require('../models/Booking');
const Waitlist = require('../models/Waitlist');
const AppError = require('../utils/AppError');

async function getAdminOverview() {
  const now = new Date();

  const [events, bookingStats, waitlistStats, perEventBookingStats, perEventWaitlistStats] =
    await Promise.all([
      Event.find({}, { 'seatLayout.seats': 0 }).sort({ dateTime: 1 }).lean(),
      Booking.aggregate([
        { $match: { status: 'confirmed' } },
        {
          $group: {
            _id: null,
            confirmedBookings: { $sum: 1 },
            ticketsSold: { $sum: '$tickets' },
            grossRevenue: { $sum: '$totalPrice' },
            checkedInCount: {
              $sum: { $cond: [{ $eq: ['$checkedIn', true] }, 1, 0] },
            },
          },
        },
      ]),
      Waitlist.countDocuments({ status: 'waiting' }),
      Booking.aggregate([
        { $match: { status: 'confirmed' } },
        {
          $group: {
            _id: '$event',
            confirmedBookings: { $sum: 1 },
            ticketsSold: { $sum: '$tickets' },
            revenue: { $sum: '$totalPrice' },
            checkedIn: { $sum: { $cond: [{ $eq: ['$checkedIn', true] }, 1, 0] } },
          },
        },
      ]),
      Waitlist.aggregate([
        { $match: { status: 'waiting' } },
        { $group: { _id: '$event', waitingCount: { $sum: 1 }, waitingTickets: { $sum: '$tickets' } } },
      ]),
    ]);

  const bMap = new Map(perEventBookingStats.map((s) => [String(s._id), s]));
  const wMap = new Map(perEventWaitlistStats.map((s) => [String(s._id), s]));

  const summary = bookingStats[0] || {
    confirmedBookings: 0,
    ticketsSold: 0,
    grossRevenue: 0,
    checkedInCount: 0,
  };

  const upcomingCount = events.filter((e) => new Date(e.dateTime) > now).length;

  const enrichedEvents = events.map((ev) => {
    const b = bMap.get(String(ev._id));
    const w = wMap.get(String(ev._id));
    return {
      ...ev,
      confirmedBookings: b?.confirmedBookings || 0,
      ticketsSold: b?.ticketsSold || 0,
      revenue: b?.revenue || 0,
      checkedIn: b?.checkedIn || 0,
      waitingCount: w?.waitingCount || 0,
      waitingTickets: w?.waitingTickets || 0,
    };
  });

  return {
    kpis: {
      totalEvents: events.length,
      upcomingEvents: upcomingCount,
      confirmedBookings: summary.confirmedBookings,
      ticketsSold: summary.ticketsSold,
      grossRevenue: summary.grossRevenue,
      checkedInCount: summary.checkedInCount,
      activeWaitlistCount: waitlistStats,
    },
    events: enrichedEvents,
  };
}

async function getEventAttendees(eventId) {
  const event = await Event.findById(eventId, { 'seatLayout.seats': 0 }).lean();
  if (!event) {
    throw new AppError('Event not found.', 404);
  }

  const [bookings, waitlist] = await Promise.all([
    Booking.find({ event: eventId })
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .lean(),
    Waitlist.find({ event: eventId })
      .populate('user', 'name email')
      .populate('promotedBooking', 'bookingCode seatIds')
      .sort({ createdAt: 1 })
      .lean(),
  ]);

  return { event, bookings, waitlist };
}

module.exports = {
  getAdminOverview,
  getEventAttendees,
};
