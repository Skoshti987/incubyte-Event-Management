const express = require('express');
const ticketController = require('../controllers/ticketController');
const { protect, requireAdmin } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/verify', protect, requireAdmin, ticketController.verifyTicket);

module.exports = router;
