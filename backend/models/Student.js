const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rollNumber: { type: String, unique: true, required: true },
  class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class' },
  guardianName: { type: String },
  guardianPhone: { type: String },
  address: { type: String },
  dateOfBirth: { type: Date },
  joinDate: { type: Date, default: Date.now },
  isActive: { type: Boolean, default: true },
  performance: [{
    subject: String,
    marks: Number,
    totalMarks: Number,
    exam: String,
    date: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Student', studentSchema);
