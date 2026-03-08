const express = require('express');
const bookingsController = require('../controllers/bookings.controller');
const { authenticate, requireRole } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/', authenticate, requireRole('admin'), bookingsController.getAll);
router.get('/mybookings/:id', authenticate, bookingsController.getMyBookings);
router.post('/new', authenticate, bookingsController.create);
router.put('/:id', authenticate, requireRole('admin'), bookingsController.update);
router.delete('/:id', authenticate, bookingsController.remove);

module.exports = router;
