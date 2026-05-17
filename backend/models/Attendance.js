const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  employee: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee', required: true },
  date: { type: Date, required: true },
  checkIn: { time: Date, location: { lat: Number, lng: Number }, method: { type: String, enum: ['manual', 'qr', 'geo'], default: 'manual' } },
  checkOut: { time: Date, location: { lat: Number, lng: Number } },
  totalHours: { type: Number, default: 0 },
  status: { type: String, enum: ['present', 'absent', 'late', 'half-day', 'on-leave', 'holiday', 'weekend'], default: 'absent' },
  isLate: { type: Boolean, default: false },
  lateMinutes: { type: Number, default: 0 },
  overtime: { type: Number, default: 0 },
  notes: String,
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

attendanceSchema.index({ employee: 1, date: 1 }, { unique: true });

attendanceSchema.methods.calculateHours = function() {
  if (this.checkIn?.time && this.checkOut?.time) {
    const diff = (this.checkOut.time - this.checkIn.time) / (1000 * 60 * 60);
    this.totalHours = Math.round(diff * 100) / 100;
    if (this.totalHours > 9) this.overtime = Math.round((this.totalHours - 9) * 100) / 100;
  }
};

module.exports = mongoose.model('Attendance', attendanceSchema);
