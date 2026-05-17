const express = require('express');
const { protect } = require('../middleware/auth');
const { Notification } = require('../models/index');
const r = express.Router();
r.get('/', protect, async (req, res) => {
  const notifications = await Notification.find({ user: req.user.id }).sort('-createdAt').limit(50);
  const unread = await Notification.countDocuments({ user: req.user.id, isRead: false });
  res.json({ success: true, notifications, unread });
});
r.put('/read-all', protect, async (req, res) => {
  await Notification.updateMany({ user: req.user.id, isRead: false }, { isRead: true });
  res.json({ success: true });
});
r.put('/:id/read', protect, async (req, res) => {
  await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
  res.json({ success: true });
});
module.exports = r;
