const mongoose = require('mongoose');

// Performance Model
const performanceSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  period: { month: Number, year: Number },
  ratings: {
    productivity: { type: Number, min: 1, max: 5 },
    quality: { type: Number, min: 1, max: 5 },
    teamwork: { type: Number, min: 1, max: 5 },
    communication: { type: Number, min: 1, max: 5 },
    punctuality: { type: Number, min: 1, max: 5 },
    leadership: { type: Number, min: 1, max: 5 },
  },
  overallRating: { type: Number, min: 1, max: 5 },
  kpis: [{ target: String, achieved: String, score: Number }],
  strengths: String,
  improvements: String,
  feedback: String,
  goals: String,
  status: { type: String, enum: ['draft', 'submitted', 'acknowledged'], default: 'draft' },
}, { timestamps: true });
performanceSchema.pre('save', function(next) {
  const r = this.ratings;
  const vals = Object.values(r).filter(v => v);
  if (vals.length) this.overallRating = Math.round((vals.reduce((a,b)=>a+b,0)/vals.length)*10)/10;
  next();
});
const Performance = mongoose.model('Performance', performanceSchema);

// Notice Board Model
const noticeSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  type: { type: String, enum: ['general', 'holiday', 'event', 'policy', 'urgent'], default: 'general' },
  targetAudience: { type: String, enum: ['all', 'admin', 'hr', 'employee'], default: 'all' },
  departments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Department' }],
  postedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  expiryDate: Date,
  attachments: [String],
  isPinned: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });
const Notice = mongoose.model('Notice', noticeSchema);

// Document Model
const documentSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['aadhaar', 'pan', 'offer-letter', 'resume', 'experience-letter', 'certificate', 'other'], required: true },
  url: { type: String, required: true },
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  size: Number,
  mimeType: String,
  isVerified: { type: Boolean, default: false },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });
const Document = mongoose.model('Document', documentSchema);

// Holiday Model
const holidaySchema = new mongoose.Schema({
  name: { type: String, required: true },
  date: { type: Date, required: true },
  type: { type: String, enum: ['national', 'regional', 'company', 'optional'], default: 'company' },
  description: String,
  isRecurring: { type: Boolean, default: false },
  year: Number,
}, { timestamps: true });
const Holiday = mongoose.model('Holiday', holidaySchema);

// Notification Model
const notificationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['leave', 'task', 'payroll', 'notice', 'attendance', 'performance', 'general'], default: 'general' },
  isRead: { type: Boolean, default: false },
  link: String,
  data: mongoose.Schema.Types.Mixed,
}, { timestamps: true });
const Notification = mongoose.model('Notification', notificationSchema);

// Settings Model
const settingsSchema = new mongoose.Schema({
  company: {
    name: { type: String, default: 'My Company' },
    logo: String,
    address: String,
    phone: String,
    email: String,
    website: String,
    timezone: { type: String, default: 'Asia/Kolkata' },
    currency: { type: String, default: 'INR' },
  },
  attendance: {
    workStartTime: { type: String, default: '09:00' },
    workEndTime: { type: String, default: '18:00' },
    lateThreshold: { type: Number, default: 15 },
    halfDayThreshold: { type: Number, default: 4 },
    weekends: { type: [String], default: ['Saturday', 'Sunday'] },
  },
  leave: {
    sickLeavePerYear: { type: Number, default: 12 },
    casualLeavePerYear: { type: Number, default: 12 },
    paidLeavePerYear: { type: Number, default: 15 },
  },
  payroll: {
    pfPercentage: { type: Number, default: 12 },
    esiPercentage: { type: Number, default: 1.75 },
    tdsPercentage: { type: Number, default: 10 },
    hraPercentage: { type: Number, default: 40 },
  },
  smtp: {
    host: String, port: Number, email: String, password: String, fromName: String,
  },
  theme: { primaryColor: { type: String, default: '#4F46E5' }, logo: String },
}, { timestamps: true });
const Settings = mongoose.model('Settings', settingsSchema);

// Chat Model
const chatSchema = new mongoose.Schema({
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isGroup: { type: Boolean, default: false },
  groupName: String,
  groupAdmin: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
}, { timestamps: true });
const Chat = mongoose.model('Chat', chatSchema);

const messageSchema = new mongoose.Schema({
  chat: { type: mongoose.Schema.Types.ObjectId, ref: 'Chat', required: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  type: { type: String, enum: ['text', 'image', 'file'], default: 'text' },
  readBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  attachments: [String],
}, { timestamps: true });
const Message = mongoose.model('Message', messageSchema);

module.exports = { Performance, Notice, Document, Holiday, Notification, Settings, Chat, Message };
