const ticketService = require('../services/ticketService');

async function verifyTicket(req, res) {
  const { token, previewOnly = false } = req.body;
  const result = await ticketService.verifyAndCheckInTicket({
    token,
    adminId: req.user._id,
    previewOnly: Boolean(previewOnly),
  });

  res.status(200).json({
    success: true,
    message:
      result.status === 'checked_in'
        ? `Check-in confirmed for ${result.booking.bookingCode}!`
        : 'Ticket verified.',
    data: result,
  });
}

module.exports = { verifyTicket };
