const express = require('express');
const moviesController = require('../controllers/movies.controller');
const { authenticate, requireRole } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/top-rated', moviesController.getTopRated);
router.get('/', moviesController.getAll);
router.get('/:id', moviesController.getById);
router.post('/', authenticate, requireRole('admin'), moviesController.create);
router.put('/:id', authenticate, requireRole('admin'), moviesController.update);
router.delete('/:id', authenticate, requireRole('admin'), moviesController.remove);

module.exports = router;
