// routes/authRoutes.js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');

router.post('/register', protect, authorize('admin'), ctrl.register);
router.post('/login', ctrl.login);
router.get('/me', protect, ctrl.getMe);
router.put('/me', protect, ctrl.updateProfile);
router.put('/change-password', protect, ctrl.changePassword);
router.post('/forgot-password', ctrl.forgotPassword);
router.put('/reset-password/:token', ctrl.resetPassword);
router.get('/users', protect, authorize('admin'), ctrl.getAllUsers);
router.put('/users/:id', protect, authorize('admin'), ctrl.updateUser);

module.exports = router;
