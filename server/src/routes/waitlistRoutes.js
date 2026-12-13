const express = require('express');
const waitlistController = require('../controllers/waitlistController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.get('/me', waitlistController.getMyWaitlist);
router.delete('/:id', waitlistController.leaveWaitlist);

module.exports = router;
