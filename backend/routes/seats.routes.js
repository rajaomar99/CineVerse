const express = require('express');
const seatsController = require('../controllers/seats.controller');
const { authenticate, requireRole } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/', seatsController.getAll);
router.get('/seatsavailability/:showid', seatsController.getAvailability);
router.get('/availseatsandprice/:showid', seatsController.getAvailSeatsAndPrice);
router.post('/', authenticate, requireRole('admin'), seatsController.create);
router.delete('/:seatid', authenticate, requireRole('admin'), seatsController.remove);

module.exports = router;
