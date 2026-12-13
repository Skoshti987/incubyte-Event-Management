const express = require('express');
const eventController = require('../controllers/eventController');
const bookingController = require('../controllers/bookingController');
const waitlistController = require('../controllers/waitlistController');
const { protect, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

// Public preview highlights for the landing page
router.get('/public-highlights', eventController.getPublicHighlights);

router.use(protect);

router.get('/', eventController.listEvents);
router.get('/search', eventController.searchEvents);
router.post('/', requireAdmin, eventController.createEvent);

router.get('/:id', eventController.getEventById);
router.put('/:id', requireAdmin, eventController.updateEvent);
router.delete('/:id', requireAdmin, eventController.deleteEvent);

router.post('/:id/book', bookingController.bookEvent);
router.post('/:id/add-seats', requireAdmin, eventController.addSeats);
router.post('/:id/waitlist', waitlistController.joinWaitlist);
router.get('/:id/waitlist', requireAdmin, waitlistController.getEventWaitlist);

module.exports = router;
