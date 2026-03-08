const express = require('express');
const authController = require('../controllers/auth.controller');
const usersController = require('../controllers/users.controller');
const { authenticate, requireRole } = require('../middlewares/auth.middleware');

const router = express.Router();

// Auth endpoints (kept at /api/users for frontend compatibility)
router.post('/signup', authController.signup);
router.post('/login', authController.login);
router.post('/logout', authController.logout);
router.get('/me', authenticate, authController.getMe);
router.get('/check-email/:email', authController.checkEmail);

// User endpoints
router.get('/', authenticate, requireRole('admin'), usersController.getAll);
router.get('/:id', authenticate, requireRole('admin'), usersController.getById);
router.patch('/:id/role', authenticate, requireRole('admin'), usersController.updateRole);
router.patch('/:id/password', authenticate, usersController.updatePassword);

module.exports = router;
