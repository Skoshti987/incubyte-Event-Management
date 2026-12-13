const bookingService = require('../services/bookingService');

async function bookEvent(req, res) {
  const booking = await bookingService.bookTickets({
    eventId: req.params.id,
    userId: req.user._id,
    tickets: req.body.tickets,
    seatIds: req.body.seatIds,
  });

  res.status(201).json({
    success: true,
    message: 'Tickets booked successfully!',
    data: booking,
  });
}

async function getMyBookings(req, res) {
  const bookings = await bookingService.getMyBookings(req.user._id);
  res.status(200).json({
    success: true,
    count: bookings.length,
    data: bookings,
  });
}

async function cancelBooking(req, res) {
  const result = await bookingService.cancelBooking({
    bookingId: req.params.id,
    userId: req.user._id,
  });

  res.status(200).json({
    success: true,
    message:
      result.promotedCount > 0
        ? `Booking cancelled. ${result.promotedCount} waitlisted user(s) automatically promoted!`
        : 'Booking cancelled and seats restored.',
    data: result,
  });
}

module.exports = {
  bookEvent,
  getMyBookings,
  cancelBooking,
};
