const express = require('express');
const router = express.Router();
const Fee = require('../models/Fee');
const { protect, authorize } = require('../middleware/auth');
const { StandardFeeStatusStrategy, strategyContext } = require('../services/FeeStatusStrategy');
const paymentSubjectInstance = require('../services/PaymentObserver');

const standardStrategy = new StandardFeeStatusStrategy();
const feeStatusContext = strategyContext(standardStrategy);

router.get('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { status, month, year } = req.query;
    const query = {};
    if (status) query.status = status;
    if (month) query.month = month;
    if (year) query.year = Number(year);

    const fees = await Fee.find(query)
      .populate({ path: 'student', populate: { path: 'user', select: 'name' } })
      .populate('class', 'name subject')
      .sort({ dueDate: 1 });
    res.json(fees);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/student/:studentId', protect, async (req, res) => {
  try {
    const fees = await Fee.find({ student: req.params.studentId })
      .populate('class', 'name subject')
      .sort({ createdAt: -1 });
    res.json(fees);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const fee = await Fee.create(req.body);
    res.status(201).json(fee);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const { paidAmount, paymentMethod, remarks } = req.body;
    const fee = await Fee.findById(req.params.id);
    if (!fee) return res.status(404).json({ message: 'Fee record not found' });

    fee.paidAmount = paidAmount;
    fee.paymentMethod = paymentMethod || fee.paymentMethod;
    fee.remarks = remarks || fee.remarks;
    fee.paidDate = new Date();

    // Use LLD Strategy Pattern to calculate the status dynamically
    fee.status = feeStatusContext.calculate(fee.amount, paidAmount, fee.dueDate);

    await fee.save();

    // Notify observers using LLD Observer Pattern
    paymentSubjectInstance.notify(fee);

    res.json(fee);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
