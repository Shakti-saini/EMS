require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Employee = require('./models/Employee');
const Department = require('./models/Department');
const { Holiday, Settings } = require('./models/index');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB');

  // Clear
  await Promise.all([User.deleteMany(), Employee.deleteMany(), Department.deleteMany(), Holiday.deleteMany(), Settings.deleteMany()]);

  // Departments
  const depts = await Department.insertMany([
    { name: 'Human Resources', description: 'HR Department', color: '#4F46E5' },
    { name: 'Development', description: 'Software Development', color: '#059669' },
    { name: 'Testing', description: 'QA & Testing', color: '#D97706' },
    { name: 'Sales', description: 'Sales & Marketing', color: '#DC2626' },
  ]);

  // Admin User
  const admin = await User.create({ name: 'Admin User', email: 'admin@company.com', password: 'Admin@123', role: 'admin' });
  const hr = await User.create({ name: 'HR Manager', email: 'hr@company.com', password: 'Hr@123', role: 'hr' });

  // Sample Employees
  const emp1 = await Employee.create({ name: 'John Doe', email: 'john@company.com', phone: '9876543210', department: depts[1]._id, designation: 'Senior Developer', salary: 75000, joiningDate: new Date('2023-01-15'), gender: 'male' });
  const emp2 = await Employee.create({ name: 'Jane Smith', email: 'jane@company.com', phone: '9876543211', department: depts[0]._id, designation: 'HR Executive', salary: 45000, joiningDate: new Date('2023-03-01'), gender: 'female' });

  const empUser1 = await User.create({ name: emp1.name, email: emp1.email, password: 'Employee@123', role: 'employee', employee: emp1._id });
  emp1.user = empUser1._id; await emp1.save();

  // Holidays
  const year = new Date().getFullYear();
  await Holiday.insertMany([
    { name: 'New Year', date: new Date(`${year}-01-01`), type: 'national', year },
    { name: 'Republic Day', date: new Date(`${year}-01-26`), type: 'national', year },
    { name: 'Holi', date: new Date(`${year}-03-25`), type: 'national', year },
    { name: 'Independence Day', date: new Date(`${year}-08-15`), type: 'national', year },
    { name: 'Gandhi Jayanti', date: new Date(`${year}-10-02`), type: 'national', year },
    { name: 'Diwali', date: new Date(`${year}-10-20`), type: 'national', year },
    { name: 'Christmas', date: new Date(`${year}-12-25`), type: 'national', year },
  ]);

  // Settings
  await Settings.create({ company: { name: 'My Company', email: 'info@company.com', timezone: 'Asia/Kolkata', currency: 'INR' } });

  console.log('✅ Seed completed!');
  console.log('Admin: admin@company.com / Admin@123');
  console.log('HR: hr@company.com / Hr@123');
  console.log('Employee: john@company.com / Employee@123');
  await mongoose.disconnect();
};

seed().catch(console.error);
