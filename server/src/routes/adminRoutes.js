const express = require('express');
const adminController = require('../controllers/adminController');
const { protect, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, requireAdmin);

router.get('/overview', adminController.getOverview);
router.get('/events/:id/bookings', adminController.getEventAttendees);

module.exports = router;
