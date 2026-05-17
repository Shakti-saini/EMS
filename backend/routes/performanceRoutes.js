const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/advancedControllers');
const r = express.Router();
r.get('/', protect, ctrl.getPerformances);
r.post('/', protect, authorize('admin', 'hr'), ctrl.createPerformance);
r.put('/:id', protect, authorize('admin', 'hr'), ctrl.updatePerformance);
module.exports = r;
