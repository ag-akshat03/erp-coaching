const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Class = require('../models/Class');
const Fee = require('../models/Fee');
const { protect, authorize } = require('../middleware/auth');

router.get('/stats', protect, authorize('admin'), async (req, res) => {
  try {
    const [totalStudents, totalTeachers, totalClasses, fees] = await Promise.all([
      Student.countDocuments({ isActive: true }),
      Teacher.countDocuments({ isActive: true }),
      Class.countDocuments({ isActive: true }),
      Fee.find({})
    ]);

    const totalRevenue = fees.filter(f => f.status === 'paid').reduce((sum, f) => sum + f.paidAmount, 0);
    const pendingFees = fees.filter(f => f.status === 'pending' || f.status === 'overdue').reduce((sum, f) => sum + (f.amount - f.paidAmount), 0);

    // Monthly revenue for chart (last 6 months)
    const monthlyRevenue = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const month = date.toLocaleString('default', { month: 'short' });
      const year = date.getFullYear();
      const monthFees = fees.filter(f => {
        const d = new Date(f.paidDate);
        return d.getMonth() === date.getMonth() && d.getFullYear() === year && f.status === 'paid';
      });
      monthlyRevenue.push({ month, revenue: monthFees.reduce((s, f) => s + f.paidAmount, 0) });
    }

    res.json({ totalStudents, totalTeachers, totalClasses, totalRevenue, pendingFees, monthlyRevenue });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
