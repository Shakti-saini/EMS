const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { Document } = require('../models/index');
const cloudinary = require('../utils/cloudinary');
const r = express.Router();
r.get('/:employeeId', protect, async (req, res) => {
  const docs = await Document.find({ employee: req.params.employeeId }).populate('uploadedBy', 'name');
  res.json({ success: true, documents: docs });
});
r.post('/', protect, async (req, res) => {
  if (!req.files?.document) return res.status(400).json({ success: false, message: 'No file uploaded' });
  const file = req.files.document;
  const result = await cloudinary.uploader.upload(file.tempFilePath, { folder: 'ems/documents', resource_type: 'auto' });
  const doc = await Document.create({ ...req.body, url: result.secure_url, uploadedBy: req.user.id, size: file.size, mimeType: file.mimetype });
  res.status(201).json({ success: true, document: doc });
});
r.delete('/:id', protect, async (req, res) => {
  await Document.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Document deleted' });
});
module.exports = r;
