const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const { leaveController: ctrl } = require('../controllers/coreControllers');
const r = express.Router();
r.post('/', protect, ctrl.applyLeave);
r.get('/', protect, ctrl.getLeaves);
r.put('/:id/status', protect, authorize('admin', 'hr'), ctrl.updateLeaveStatus);
r.get('/balance', protect, ctrl.getLeaveBalance);
module.exports = r;
