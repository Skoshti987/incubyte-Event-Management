const waitlistService = require('../services/waitlistService');

async function joinWaitlist(req, res) {
  const entry = await waitlistService.joinWaitlist({
    eventId: req.params.id,
    userId: req.user._id,
    tickets: req.body.tickets || 1,
  });

  res.status(201).json({
    success: true,
    message: `Added to waitlist at position #${entry.position}.`,
    data: entry,
  });
}

async function getMyWaitlist(req, res) {
  const entries = await waitlistService.getMyWaitlist(req.user._id);
  res.status(200).json({
    success: true,
    count: entries.length,
    data: entries,
  });
}

async function leaveWaitlist(req, res) {
  const entry = await waitlistService.leaveWaitlist({
    waitlistId: req.params.id,
    userId: req.user._id,
  });

  res.status(200).json({
    success: true,
    message: 'Removed from waitlist.',
    data: entry,
  });
}

async function getEventWaitlist(req, res) {
  const entries = await waitlistService.getEventWaitlist(req.params.id);
  res.status(200).json({
    success: true,
    count: entries.length,
    data: entries,
  });
}

module.exports = {
  joinWaitlist,
  getMyWaitlist,
  leaveWaitlist,
  getEventWaitlist,
};
