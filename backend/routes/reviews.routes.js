const express = require('express');
const reviewsController = require('../controllers/reviews.controller');

const router = express.Router();

router.get('/:id', reviewsController.getByMovieId);
router.post('/add', reviewsController.create);
router.delete('/delete/:reviewid', reviewsController.remove);

module.exports = router;
