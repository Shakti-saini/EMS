const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const employeeSchema = new mongoose.Schema({
  employeeId: { type: String, unique: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: { type: String, required: true },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department', required: true },
  designation: { type: String, required: true },
  salary: { type: Number, required: true },
  joiningDate: { type: Date, required: true },
  address: {
    street: String, city: String, state: String, country: String, zipCode: String
  },
  profilePhoto: { type: String, default: '' },
  gender: { type: String, enum: ['male', 'female', 'other'] },
  dateOfBirth: Date,
  bloodGroup: String,
  emergencyContact: { name: String, phone: String, relation: String },
  bankDetails: { bankName: String, accountNumber: String, ifscCode: String },
  employmentType: { type: String, enum: ['full-time', 'part-time', 'contract', 'intern'], default: 'full-time' },
  status: { type: String, enum: ['active', 'inactive', 'terminated'], default: 'active' },
  reportingTo: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  leaveBalance: {
    sick: { type: Number, default: 12 },
    casual: { type: Number, default: 12 },
    paid: { type: Number, default: 15 }
  },
}, { timestamps: true });

employeeSchema.pre('save', async function(next) {
  if (!this.employeeId) {
    const count = await mongoose.model('Employee').countDocuments();
    this.employeeId = `EMP${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Employee', employeeSchema);
