const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/advancedControllers');
const r = express.Router();
r.get('/', protect, ctrl.getPayrolls);
r.post('/process', protect, authorize('admin', 'hr'), ctrl.processPayroll);
r.get('/:id/payslip', protect, ctrl.downloadPayslip);
module.exports = r;
