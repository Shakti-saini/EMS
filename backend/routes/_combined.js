// payrollRoutes.js
const express = require('express');
const { protect, authorize } = require('../middleware/auth');
const ctrl = require('../controllers/advancedControllers');

const payrollRouter = express.Router();
payrollRouter.get('/', protect, ctrl.getPayrolls);
payrollRouter.post('/process', protect, authorize('admin', 'hr'), ctrl.processPayroll);
payrollRouter.get('/:id/payslip', protect, ctrl.downloadPayslip);
module.exports = { payrollRouter };

// taskRoutes.js
const taskRouter = express.Router();
taskRouter.get('/', protect, ctrl.getTasks);
taskRouter.post('/', protect, authorize('admin', 'hr', 'employee'), ctrl.createTask);
taskRouter.put('/:id', protect, ctrl.updateTask);
taskRouter.delete('/:id', protect, authorize('admin', 'hr'), ctrl.deleteTask);
taskRouter.post('/:id/comments', protect, ctrl.addComment);
module.exports = { taskRouter };

// performanceRoutes.js
const perfRouter = express.Router();
perfRouter.get('/', protect, ctrl.getPerformances);
perfRouter.post('/', protect, authorize('admin', 'hr'), ctrl.createPerformance);
perfRouter.put('/:id', protect, authorize('admin', 'hr'), ctrl.updatePerformance);
module.exports = { perfRouter };

// noticeRoutes.js
const noticeRouter = express.Router();
noticeRouter.get('/', protect, ctrl.getNotices);
noticeRouter.post('/', protect, authorize('admin', 'hr'), ctrl.createNotice);
noticeRouter.put('/:id', protect, authorize('admin', 'hr'), ctrl.updateNotice);
noticeRouter.delete('/:id', protect, authorize('admin'), ctrl.deleteNotice);
module.exports = { noticeRouter };

// dashboardRoutes.js
const dashRouter = express.Router();
dashRouter.get('/', protect, ctrl.getDashboard);
module.exports = { dashRouter };
