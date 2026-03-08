const express = require('express');
const screensController = require('../controllers/screens.controller');
const { authenticate, requireRole } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/', screensController.getAll);
router.post('/', authenticate, requireRole('admin'), screensController.create);
router.put('/:screenid', authenticate, requireRole('admin'), screensController.update);
router.delete('/:screenid', authenticate, requireRole('admin'), screensController.remove);

module.exports = router;
