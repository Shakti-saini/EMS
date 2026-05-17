const Employee = require('../models/Employee');
const User = require('../models/User');
const { sendEmail } = require('../utils/email');
const cloudinary = require('../utils/cloudinary');
const bcrypt = require('bcryptjs');

exports.getEmployees = async (req, res) => {
  const { search, department, status, page = 1, limit = 10, sort = '-createdAt' } = req.query;
  const query = {};
  if (search) query.$or = [
    { name: { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } },
    { employeeId: { $regex: search, $options: 'i' } },
    { designation: { $regex: search, $options: 'i' } }
  ];
  if (department) query.department = department;
  if (status) query.status = status;
  const skip = (page - 1) * limit;
  const [employees, total] = await Promise.all([
    Employee.find(query).populate('department', 'name color').populate('reportingTo', 'name').skip(skip).limit(+limit).sort(sort),
    Employee.countDocuments(query)
  ]);
  res.json({ success: true, count: employees.length, total, pages: Math.ceil(total / limit), employees });
};

exports.getEmployee = async (req, res) => {
  const employee = await Employee.findById(req.params.id)
    .populate('department', 'name').populate('reportingTo', 'name email').populate('user', 'email role lastLogin');
  if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' });
  res.json({ success: true, employee });
};

exports.createEmployee = async (req, res) => {
  const { name, email, phone, department, designation, salary, joiningDate, address, gender, dateOfBirth, employmentType, reportingTo, createUser, password, role } = req.body;
  const employee = await Employee.create({ name, email, phone, department, designation, salary, joiningDate, address, gender, dateOfBirth, employmentType, reportingTo });

  if (createUser) {
    const user = await User.create({ name, email, password: password || 'Employee@123', role: role || 'employee', employee: employee._id });
    employee.user = user._id;
    await employee.save();
    await sendEmail({
      email, subject: 'Welcome to the Company!',
      html: `<h2>Welcome ${name}!</h2><p>Your Employee ID: <strong>${employee.employeeId}</strong></p><p>Email: ${email}<br>Password: ${password || 'Employee@123'}</p>`
    }).catch(console.error);
  }
  const populated = await Employee.findById(employee._id).populate('department', 'name');
  res.status(201).json({ success: true, employee: populated });
};

exports.updateEmployee = async (req, res) => {
  const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
    .populate('department', 'name').populate('reportingTo', 'name');
  if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' });
  res.json({ success: true, employee });
};

exports.deleteEmployee = async (req, res) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee) return res.status(404).json({ success: false, message: 'Employee not found' });
  if (employee.user) await User.findByIdAndUpdate(employee.user, { isActive: false });
  await employee.deleteOne();
  res.json({ success: true, message: 'Employee deleted' });
};

exports.uploadProfilePhoto = async (req, res) => {
  if (!req.files?.photo) return res.status(400).json({ success: false, message: 'Please upload a photo' });
  const file = req.files.photo;
  if (!file.mimetype.startsWith('image')) return res.status(400).json({ success: false, message: 'Please upload an image file' });
  try {
    const result = await cloudinary.uploader.upload(file.tempFilePath, { folder: 'ems/profiles', width: 300, height: 300, crop: 'fill' });
    const employee = await Employee.findByIdAndUpdate(req.params.id, { profilePhoto: result.secure_url }, { new: true });
    res.json({ success: true, profilePhoto: result.secure_url, employee });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Upload failed' });
  }
};

exports.getMyProfile = async (req, res) => {
  const employee = await Employee.findOne({ user: req.user.id }).populate('department', 'name').populate('reportingTo', 'name email');
  if (!employee) return res.status(404).json({ success: false, message: 'Profile not found' });
  res.json({ success: true, employee });
};
