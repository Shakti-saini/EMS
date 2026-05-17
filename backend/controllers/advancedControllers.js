const Payroll = require('../models/Payroll');
const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const Task = require('../models/Task');
const Department = require('../models/Department')
const { Performance, Notice, Holiday, Notification, Settings } = require('../models/index');
const Leave = require('../models/Leave');
const moment = require('moment');
const PDFDocument = require('pdfkit');
const errorHandler = require('../middleware/errorHandler');

// ===== PAYROLL =====
exports.processPayroll = async (req, res) => {
  const { employeeId, month, year, allowances, deductions, bonus, overtime } = req.body;
  const emp = await Employee.findById(employeeId);
  if (!emp) return res.status(404).json({ success: false, message: 'Employee not found' });
  const start = moment({ year, month: month - 1 }).startOf('month').toDate();
  const end = moment({ year, month: month - 1 }).endOf('month').toDate();
  const attRecords = await Attendance.find({ employee: employeeId, date: { $gte: start, $lte: end } });
  const presentDays = attRecords.filter(r => ['present', 'late'].includes(r.status)).length;
  const leaveDays = attRecords.filter(r => r.status === 'on-leave').length;
  const settings = await Settings.findOne() || {};
  const pf = (emp.salary * (settings.payroll?.pfPercentage || 12)) / 100;
  const payroll = await Payroll.findOneAndUpdate(
    { employee: employeeId, month, year },
    { employee: employeeId, month, year, basicSalary: emp.salary, allowances: allowances || { hra: emp.salary * 0.4, da: emp.salary * 0.1, ta: 1500, medical: 1250, other: 0 }, deductions: { pf, esi: emp.salary * 0.0175, tds: 0, loan: 0, ...deductions }, bonus: bonus || 0, overtime: overtime || 0, presentDays, leaveDays, status: 'processed', processedBy: req.user.id },
    { upsert: true, new: true, runValidators: true }
  );
  res.json({ success: true, payroll });
};

exports.getPayrolls = async (req, res) => {
  const { month, year, employeeId, status } = req.query;
  const query = {};
  if (month) query.month = +month;
  if (year) query.year = +year;
  if (employeeId) query.employee = employeeId;
  if (status) query.status = status;
  if (req.user.role === 'employee') {
    const emp = await Employee.findOne({ user: req.user.id });
    if (emp) query.employee = emp._id;
  }
  const payrolls = await Payroll.find(query).populate('employee', 'name employeeId department designation').sort('-year -month');
  res.json({ success: true, count: payrolls.length, payrolls });
};

exports.downloadPayslip = async (req, res) => {
  const payroll = await Payroll.findById(req.params.id).populate('employee', 'name employeeId department designation');
  if (!payroll) return res.status(404).json({ success: false, message: 'Payroll not found' });
  const doc = new PDFDocument({ size: 'A4', margin: 50 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=payslip-${payroll.employee.employeeId}-${payroll.month}-${payroll.year}.pdf`);
  doc.pipe(res);
  doc.fontSize(20).text('SALARY SLIP', { align: 'center' });
  doc.moveDown().fontSize(12).text(`Employee: ${payroll.employee.name}`, 50).text(`Employee ID: ${payroll.employee.employeeId}`).text(`Period: ${moment({ year: payroll.year, month: payroll.month - 1 }).format('MMMM YYYY')}`);
  doc.moveDown().text('EARNINGS', { underline: true }).text(`Basic Salary: ₹${payroll.basicSalary}`).text(`HRA: ₹${payroll.allowances.hra}`).text(`DA: ₹${payroll.allowances.da}`).text(`Bonus: ₹${payroll.bonus}`).text(`Gross Salary: ₹${payroll.grossSalary}`, { bold: true });
  doc.moveDown().text('DEDUCTIONS', { underline: true }).text(`PF: ₹${payroll.deductions.pf}`).text(`ESI: ₹${payroll.deductions.esi}`).text(`TDS: ₹${payroll.deductions.tds}`).text(`Total Deductions: ₹${payroll.totalDeductions}`);
  doc.moveDown().fontSize(14).text(`NET SALARY: ₹${payroll.netSalary}`, { bold: true });
  doc.end();
};

// ===== TASKS =====
exports.getTasks = async (req, res) => {
  const { status, priority, assignedTo, page = 1, limit = 10 } = req.query;
  const query = {};
  if (status) query.status = status;
  if (priority) query.priority = priority;
  if (assignedTo) query.assignedTo = assignedTo;
  if (req.user.role === 'employee') {
    const emp = await Employee.findOne({ user: req.user.id });
    if (emp) query.assignedTo = emp._id;
  }
  const tasks = await Task.find(query).populate('assignedTo', 'name profilePhoto').populate('assignedBy', 'name').populate('department', 'name').sort('-createdAt').skip((page-1)*limit).limit(+limit);
  const total = await Task.countDocuments(query);
  res.json({ success: true, count: tasks.length, total, tasks });
};

exports.createTask = async (req, res) => {
  const task = await Task.create({ ...req.body, assignedBy: req.user.id });
  for (const empId of req.body.assignedTo || []) {
    const emp = await Employee.findById(empId);
    if (emp?.user) await Notification.create({ user: emp.user, title: 'New Task Assigned', message: `Task "${task.title}" has been assigned to you`, type: 'task' });
  }
  res.status(201).json({ success: true, task });
};

exports.updateTask = async (req, res) => {
  const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('assignedTo', 'name').populate('assignedBy', 'name');
  if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
  res.json({ success: true, task });
};

exports.addComment = async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ success: false, message: 'Task not found' });
  task.comments.push({ user: req.user.id, text: req.body.text });
  await task.save();
  const populated = await Task.findById(task._id).populate('comments.user', 'name avatar');
  res.json({ success: true, task: populated });
};

exports.deleteTask = async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Task deleted' });
};

// ===== PERFORMANCE =====
exports.getPerformances = async (req, res) => {
  const { employeeId, month, year } = req.query;
  const query = {};
  if (employeeId) query.employee = employeeId;
  if (month) query['period.month'] = +month;
  if (year) query['period.year'] = +year;
  const performances = await Performance.find(query).populate('employee', 'name employeeId department').populate('reviewer', 'name');
  res.json({ success: true, performances });
};

exports.createPerformance = async (req, res) => {
  const performance = await Performance.create({ ...req.body, reviewer: req.user.id });
  res.status(201).json({ success: true, performance });
};

exports.updatePerformance = async (req, res) => {
  const performance = await Performance.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, performance });
};

// ===== NOTICE BOARD =====
exports.getNotices = async (req, res) => {
  const { type, page = 1, limit = 10 } = req.query;
  const query = { isActive: true };
  if (type) query.type = type;
  if (req.user.role !== 'admin') query.$or = [{ targetAudience: 'all' }, { targetAudience: req.user.role }];
  const notices = await Notice.find(query).populate('postedBy', 'name').sort('-isPinned -createdAt').skip((page-1)*limit).limit(+limit);
  const total = await Notice.countDocuments(query);
  res.json({ success: true, count: notices.length, total, notices });
};

exports.createNotice = async (req, res) => {
  const notice = await Notice.create({ ...req.body, postedBy: req.user.id });
  res.status(201).json({ success: true, notice });
};

exports.updateNotice = async (req, res) => {
  const notice = await Notice.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, notice });
};

exports.deleteNotice = async (req, res) => {
  await Notice.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: 'Notice deleted' });
};

// ===== DASHBOARD =====
exports.getDashboard = async (req, res) => {
  try{
  const today = moment().startOf('day').toDate();
  const monthStart = moment().startOf('month').toDate();
  const monthEnd = moment().endOf('month').toDate();
  const [totalEmployees, activeEmployees, todayAttendance, pendingLeaves, monthlyPayroll, departments, recentTasks, upcomingHolidays] = await Promise.all([
    Employee.countDocuments(),
    Employee.countDocuments({ status: 'active' }),
    Attendance.countDocuments({ date: { $gte: today }, status: { $in: ['present', 'late'] } }),
    Leave.countDocuments({ status: 'pending' }),
    Payroll.aggregate([{ $match: { month: moment().month() + 1, year: moment().year() } }, { $group: { _id: null, total: { $sum: '$netSalary' } } }]),
    Department.find().populate('employeeCount'),
    Task.find({ status: { $ne: 'completed' } }).populate('assignedTo', 'name').sort('-createdAt').limit(5),
    Holiday.find({ date: { $gte: new Date() } }).sort('date').limit(5)
  ]);
  const deptData = await Employee.aggregate([{ $group: { _id: '$department', count: { $sum: 1 } } }, { $lookup: { from: 'departments', localField: '_id', foreignField: '_id', as: 'dept' } }, { $unwind: '$dept' }, { $project: { name: '$dept.name', count: 1, color: '$dept.color' } }]);
  const attendanceTrend = await Attendance.aggregate([
    { $match: { date: { $gte: monthStart, $lte: monthEnd } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } }, present: { $sum: { $cond: [{ $in: ['$status', ['present', 'late']] }, 1, 0] } }, absent: { $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] } } } },
    { $sort: { _id: 1 } }, { $limit: 30 }
  ]);
  res.json({ success: true, stats: { totalEmployees, activeEmployees, todayAttendance, pendingLeaves, monthlySalaryExpense: monthlyPayroll[0]?.total || 0 }, departmentData: deptData, attendanceTrend, recentTasks, upcomingHolidays });
  }catch(err){
    res.json({Error:err})
  }
};
