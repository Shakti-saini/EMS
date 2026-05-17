const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { Settings } = require('../models/index');
const r = express.Router();
r.get('/', protect, async (req, res) => {
  let settings = await Settings.findOne();
  if (!settings) settings = await Settings.create({});
  res.json({ success: true, settings });
});
r.put('/', protect, authorize('admin'), async (req, res) => {
  let settings = await Settings.findOne();
  if (!settings) settings = new Settings();
  Object.assign(settings, req.body);
  await settings.save();
  res.json({ success: true, settings });
});
module.exports = r;
