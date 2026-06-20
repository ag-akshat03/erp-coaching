const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');
const UserFactory = require('../services/UserFactory');

// GET all students (admin, teacher)
router.get('/', protect, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const users = search
      ? await User.find({ role: 'student', name: { $regex: search, $options: 'i' } }).select('_id')
      : null;
    const query = users ? { user: { $in: users.map(u => u._id) } } : {};

    const students = await Student.find(query)
      .populate('user', 'name email phone')
      .populate('class', 'name subject')
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    const total = await Student.countDocuments(query);
    res.json({ students, total, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single student
router.get('/:id', protect, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('user', 'name email phone')
      .populate('class', 'name subject schedule');
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST create student (admin only)
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { name, email, password, phone, rollNumber, classId, guardianName, guardianPhone, address, dateOfBirth } = req.body;
    const student = await UserFactory.register(
      'student',
      { name, email, password, role: 'student', phone },
      { rollNumber, class: classId, guardianName, guardianPhone, address, dateOfBirth }
    );
    res.status(201).json(await student.populate('user', 'name email phone'));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT update student
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('user', 'name email');
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE student
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    await User.findByIdAndDelete(student.user);
    await student.deleteOne();
    res.json({ message: 'Student deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST add performance record
router.post('/:id/performance', protect, authorize('admin', 'teacher'), async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    student.performance.push(req.body);
    await student.save();
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
