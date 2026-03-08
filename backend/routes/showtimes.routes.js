const express = require('express');
const showtimesController = require('../controllers/showtimes.controller');
const { authenticate, requireRole } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/', showtimesController.getAll);
router.post('/', authenticate, requireRole('admin'), showtimesController.create);
router.put('/:id', authenticate, requireRole('admin'), showtimesController.update);
router.delete('/:id', authenticate, requireRole('admin'), showtimesController.remove);

module.exports = router;
