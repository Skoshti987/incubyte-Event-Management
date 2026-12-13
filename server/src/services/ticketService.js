const Booking = require('../models/Booking');
const AppError = require('../utils/AppError');
const { verifyQrToken } = require('../utils/qr');

async function verifyAndCheckInTicket({ token, adminId, previewOnly = false }) {
  const parsed = verifyQrToken(token);
  if (!parsed.valid) {
    throw new AppError(parsed.reason || 'Invalid QR ticket.', 400);
  }

  const booking = await Booking.findOne({ bookingCode: parsed.bookingCode })
    .populate('user', 'name email')
    .populate('event', 'eventCode name venue category dateTime');

  if (!booking) {
    throw new AppError(`No booking found for ticket code '${parsed.bookingCode}'.`, 404);
  }

  if (parsed.mode === 'qr') {
    if (
      String(booking._id) !== parsed.bookingId ||
      String(booking.event?._id || booking.event) !== parsed.eventId
    ) {
      throw new AppError('QR payload does not match booking record.', 400);
    }
  }

  if (booking.status === 'cancelled') {
    throw new AppError(
      `Ticket ${booking.bookingCode} was cancelled and is no longer valid for entry.`,
      400
    );
  }

  if (previewOnly) {
    return {
      status: booking.checkedIn ? 'already_checked_in' : 'valid',
      booking,
    };
  }

  if (booking.checkedIn) {
    const err = new AppError(
      `Ticket ${booking.bookingCode} was already checked in at ${new Date(booking.checkedInAt).toLocaleString()}.`,
      409,
      { checkedInAt: booking.checkedInAt, booking }
    );
    throw err;
  }

  const updated = await Booking.findOneAndUpdate(
    { _id: booking._id, status: 'confirmed', checkedIn: false },
    { $set: { checkedIn: true, checkedInAt: new Date(), checkedInBy: adminId } },
    { returnDocument: 'after' }
  )
    .populate('user', 'name email')
    .populate('event', 'eventCode name venue category dateTime');

  if (!updated) {
    throw new AppError('Ticket was already checked in concurrently.', 409);
  }

  return {
    status: 'checked_in',
    booking: updated,
  };
}

module.exports = {
  verifyAndCheckInTicket,
};
