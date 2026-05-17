const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/advancedControllers');
const r = express.Router();
r.get('/', protect, ctrl.getNotices);
r.post('/', protect, authorize('admin', 'hr'), ctrl.createNotice);
r.put('/:id', protect, authorize('admin', 'hr'), ctrl.updateNotice);
r.delete('/:id', protect, authorize('admin'), ctrl.deleteNotice);
module.exports = r;
