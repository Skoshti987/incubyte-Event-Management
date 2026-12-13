const eventService = require('../services/eventService');
const waitlistService = require('../services/waitlistService');

async function createEvent(req, res) {
  const event = await eventService.createEvent(req.body, req.user._id);
  res.status(201).json({
    success: true,
    message: 'Event created successfully.',
    data: event,
  });
}

async function listEvents(_req, res) {
  const events = await eventService.listUpcomingEvents();
  res.status(200).json({
    success: true,
    count: events.length,
    data: events,
  });
}

async function getPublicHighlights(_req, res) {
  const events = await eventService.listPublicHighlights(6);
  res.status(200).json({
    success: true,
    count: events.length,
    data: events,
  });
}

async function searchEvents(req, res) {
  const events = await eventService.searchEvents(req.query);
  res.status(200).json({
    success: true,
    count: events.length,
    data: events,
  });
}

async function getEventById(req, res) {
  const event = await eventService.getEventById(req.params.id);
  res.status(200).json({
    success: true,
    data: event,
  });
}

async function updateEvent(req, res) {
  const event = await eventService.updateEvent(req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: 'Event updated successfully.',
    data: event,
  });
}

async function deleteEvent(req, res) {
  await eventService.deleteEvent(req.params.id);
  res.status(200).json({
    success: true,
    message: 'Event deleted successfully.',
  });
}

async function addSeats(req, res) {
  const event = await eventService.addSeatsRaw(req.params.id, req.body.seats);
  const promotions = await waitlistService.promoteWaitlistForEvent(event._id);
  const refreshed = await eventService.getEventById(event._id);

  res.status(200).json({
    success: true,
    message:
      promotions.length > 0
        ? `Added ${req.body.seats} seat(s) and automatically promoted ${promotions.length} waitlist booking(s).`
        : `Added ${req.body.seats} seat(s) successfully.`,
    data: {
      event: refreshed,
      promotedCount: promotions.length,
      promotions,
    },
  });
}

module.exports = {
  createEvent,
  listEvents,
  getPublicHighlights,
  searchEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  addSeats,
};
