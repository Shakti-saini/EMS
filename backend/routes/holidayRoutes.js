const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { Holiday } = require('../models/index');
const r = express.Router();
r.get('/', protect, async (req, res) => {
  const { year } = req.query;
  const q = year ? { year: +year } : {};
  const holidays = await Holiday.find(q).sort('date');
  res.json({ success: true, holidays });
});
r.post('/', protect, authorize('admin', 'hr'), async (req, res) => {
  const holiday = await Holiday.create({ ...req.body, year: new Date(req.body.date).getFullYear() });
  res.status(201).json({ success: true, holiday });
});
r.put('/:id', protect, authorize('admin', 'hr'), async (req, res) => {
  const holiday = await Holiday.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, holiday });
});
r.delete('/:id', protect, authorize('admin'), async (req, res) => {
  await Holiday.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Holiday deleted' });
});
module.exports = r;
