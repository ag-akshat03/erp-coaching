const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  class: { type: mongoose.Schema.Types.ObjectId, ref: 'Class' },
  amount: { type: Number, required: true },
  paidAmount: { type: Number, default: 0 },
  dueDate: { type: Date, required: true },
  paidDate: { type: Date },
  status: { type: String, enum: ['pending', 'paid', 'partial', 'overdue'], default: 'pending' },
  month: { type: String },
  year: { type: Number },
  paymentMethod: { type: String, enum: ['cash', 'online', 'cheque'], default: 'cash' },
  remarks: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Fee', feeSchema);
