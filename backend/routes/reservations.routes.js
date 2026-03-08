const express = require('express');
const reservationsController = require('../controllers/reservations.controller');
const { authenticate } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/', authenticate, reservationsController.getAll);
router.post('/', authenticate, reservationsController.create);

module.exports = router;
