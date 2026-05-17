// Employee Routes
const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/employeeController');
const r = express.Router();
r.get('/', protect, ctrl.getEmployees);
r.get('/profile/me', protect, ctrl.getMyProfile);
r.get('/:id', protect, ctrl.getEmployee);
r.post('/', protect, authorize('admin', 'hr'), ctrl.createEmployee);
r.put('/:id', protect, authorize('admin', 'hr'), ctrl.updateEmployee);
r.delete('/:id', protect, authorize('admin'), ctrl.deleteEmployee);
r.put('/:id/photo', protect, ctrl.uploadProfilePhoto);
module.exports = r;
