// ===== DEPARTMENT CONTROLLER =====
const Department = require('../models/Department');
const Employee = require('../models/Employee');

const deptController = {
  getDepartments: async (req, res) => {
    const departments = await Department.find().populate('head', 'name email profilePhoto').populate('employeeCount');
    res.json({ success: true, count: departments.length, departments });
  },
  getDepartment: async (req, res) => {
    const department = await Department.findById(req.params.id).populate('head', 'name email');
    if (!department) return res.status(404).json({ success: false, message: 'Department not found' });
    const employees = await Employee.find({ department: req.params.id, status: 'active' }).select('name designation profilePhoto employeeId');
    res.json({ success: true, department, employees });
  },
  createDepartment: async (req, res) => {
    const department = await Department.create(req.body);
    res.status(201).json({ success: true, department });
  },
  updateDepartment: async (req, res) => {
    const department = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!department) return res.status(404).json({ success: false, message: 'Department not found' });
    res.json({ success: true, department });
  },
  deleteDepartment: async (req, res) => {
    const count = await Employee.countDocuments({ department: req.params.id });
    if (count > 0) return res.status(400).json({ success: false, message: `Cannot delete: ${count} employees in this department` });
    await Department.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Department deleted' });
  }
};
module.exports.deptController = deptController;

// ===== ATTENDANCE CONTROLLER =====
const Attendance = require('../models/Attendance');
const moment = require('moment');

const attController = {
  checkIn: async (req, res) => {
    const { employeeId, location, method } = req.body;
    const today = moment().startOf('day').toDate();
    const existing = await Attendance.findOne({ employee: employeeId, date: { $gte: today } });
    if (existing?.checkIn?.time) return res.status(400).json({ success: false, message: 'Already checked in today' });

    const now = new Date();
    const workStart = moment().set({ hour: 9, minute: 0, second: 0 });
    const isLate = moment(now).isAfter(workStart);
    const lateMinutes = isLate ? moment(now).diff(workStart, 'minutes') : 0;

    const attendance = await Attendance.findOneAndUpdate(
      { employee: employeeId, date: { $gte: today } },
      { employee: employeeId, date: today, checkIn: { time: now, location, method: method || 'manual' }, status: isLate ? 'late' : 'present', isLate, lateMinutes },
      { upsert: true, new: true }
    );
    res.json({ success: true, attendance, message: isLate ? `Checked in late by ${lateMinutes} minutes` : 'Checked in successfully' });
  },

  checkOut: async (req, res) => {
    const { employeeId, location } = req.body;
    const today = moment().startOf('day').toDate();
    const attendance = await Attendance.findOne({ employee: employeeId, date: { $gte: today } });
    if (!attendance) return res.status(404).json({ success: false, message: 'No check-in found for today' });
    if (attendance.checkOut?.time) return res.status(400).json({ success: false, message: 'Already checked out' });

    attendance.checkOut = { time: new Date(), location };
    attendance.calculateHours();
    if (attendance.totalHours < 4) attendance.status = 'half-day';
    await attendance.save();
    res.json({ success: true, attendance, message: `Checked out. Total hours: ${attendance.totalHours}` });
  },

  getAttendance: async (req, res) => {
    const { employeeId, month, year, page = 1, limit = 31 } = req.query;
    const query = {};
    if (employeeId) query.employee = employeeId;
    if (month && year) {
      const start = moment({ year: +year, month: +month - 1 }).startOf('month');
      const end = moment({ year: +year, month: +month - 1 }).endOf('month');
      query.date = { $gte: start.toDate(), $lte: end.toDate() };
    }
    const attendance = await Attendance.find(query).populate('employee', 'name employeeId department').sort('-date').skip((page-1)*limit).limit(+limit);
    res.json({ success: true, count: attendance.length, attendance });
  },

  getMonthlyReport: async (req, res) => {
    const { month, year, employeeId } = req.query;
    const start = moment({ year: +year, month: +month - 1 }).startOf('month');
    const end = moment({ year: +year, month: +month - 1 }).endOf('month');
    const query = { date: { $gte: start.toDate(), $lte: end.toDate() } };
    if (employeeId) query.employee = employeeId;
    const records = await Attendance.find(query).populate('employee', 'name employeeId');
    const summary = records.reduce((acc, r) => {
      const id = r.employee._id.toString();
      if (!acc[id]) acc[id] = { employee: r.employee, present: 0, absent: 0, late: 0, halfDay: 0, totalHours: 0 };
      if (r.status === 'present' || r.status === 'late') acc[id].present++;
      if (r.status === 'absent') acc[id].absent++;
      if (r.status === 'late') acc[id].late++;
      if (r.status === 'half-day') acc[id].halfDay++;
      acc[id].totalHours += r.totalHours || 0;
      return acc;
    }, {});
    res.json({ success: true, report: Object.values(summary) });
  },

  todayAttendance: async (req, res) => {
    const today = moment().startOf('day').toDate();
    const tomorrow = moment().endOf('day').toDate();
    const records = await Attendance.find({ date: { $gte: today, $lte: tomorrow } }).populate('employee', 'name employeeId profilePhoto department');
    res.json({ success: true, records });
  }
};
module.exports.attController = attController;

// ===== LEAVE CONTROLLER =====
const Leave = require('../models/Leave');
const { Notification } = require('../models/index');

const leaveController = {
  applyLeave: async (req, res) => {
    const { employee, leaveType, startDate, endDate, reason, isHalfDay, halfDayType } = req.body;
    const start = new Date(startDate), end = new Date(endDate);
    const totalDays = isHalfDay ? 0.5 : Math.ceil((end - start) / (1000*60*60*24)) + 1;
    const emp = await Employee.findById(employee);
    if (emp.leaveBalance[leaveType] < totalDays) return res.status(400).json({ success: false, message: 'Insufficient leave balance' });
    const leave = await Leave.create({ employee, leaveType, startDate, endDate, totalDays, reason, isHalfDay, halfDayType });
    await Notification.create({ user: req.user.id, title: 'Leave Applied', message: `Your ${leaveType} leave has been submitted for approval`, type: 'leave' });
    res.status(201).json({ success: true, leave });
  },

  getLeaves: async (req, res) => {
    const { employee, status, leaveType, page = 1, limit = 10 } = req.query;
    const query = {};
    if (employee) query.employee = employee;
    if (status) query.status = status;
    if (leaveType) query.leaveType = leaveType;
    if (req.user.role === 'employee') {
      const emp = await Employee.findOne({ user: req.user.id });
      if (emp) query.employee = emp._id;
    }
    const [leaves, total] = await Promise.all([
      Leave.find(query).populate('employee', 'name employeeId profilePhoto department').populate('approvedBy', 'name').sort('-createdAt').skip((page-1)*limit).limit(+limit),
      Leave.countDocuments(query)
    ]);
    res.json({ success: true, count: leaves.length, total, leaves });
  },

  updateLeaveStatus: async (req, res) => {
    const { status, rejectionReason } = req.body;
    const leave = await Leave.findById(req.params.id).populate('employee');
    if (!leave) return res.status(404).json({ success: false, message: 'Leave not found' });
    leave.status = status;
    leave.approvedBy = req.user.id;
    leave.approvedAt = new Date();
    if (status === 'rejected') leave.rejectionReason = rejectionReason;
    if (status === 'approved') {
      const emp = await Employee.findById(leave.employee._id);
      emp.leaveBalance[leave.leaveType] -= leave.totalDays;
      await emp.save();
    }
    await leave.save();
    await Notification.create({ user: leave.employee.user, title: `Leave ${status}`, message: `Your ${leave.leaveType} leave has been ${status}`, type: 'leave' });
    res.json({ success: true, leave });
  },

  getLeaveBalance: async (req, res) => {
    const emp = await Employee.findOne({ user: req.user.id });
    if (!emp) return res.status(404).json({ success: false, message: 'Employee not found' });
    res.json({ success: true, balance: emp.leaveBalance });
  }
};
module.exports.leaveController = leaveController;
