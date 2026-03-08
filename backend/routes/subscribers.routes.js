const express = require('express');
const subscribersController = require('../controllers/subscribers.controller');

const router = express.Router();

router.post('/new', subscribersController.subscribe);
router.get('/:subemail', subscribersController.getByEmail);

module.exports = router;
