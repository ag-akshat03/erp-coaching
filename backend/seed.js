require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const Student = require('./models/Student');
const Teacher = require('./models/Teacher');
const Class = require('./models/Class');
const Fee = require('./models/Fee');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}), Student.deleteMany({}),
      Teacher.deleteMany({}), Class.deleteMany({}), Fee.deleteMany({})
    ]);
    console.log('Cleared existing data');

    // Create Admin
    const admin = await User.create({
      name: 'Admin User', email: 'admin@coaching.com',
      password: 'admin123', role: 'admin', phone: '9999999999'
    });
    console.log('✅ Admin created: admin@coaching.com / admin123');

    // Create Teachers
    const t1User = await User.create({ name: 'Dr. Ramesh Kumar', email: 'ramesh@coaching.com', password: 'teacher123', role: 'teacher', phone: '9876543210' });
    const t2User = await User.create({ name: 'Prof. Sunita Sharma', email: 'sunita@coaching.com', password: 'teacher123', role: 'teacher', phone: '9876543211' });

    const teacher1 = await Teacher.create({ user: t1User._id, employeeId: 'TCH001', subjects: ['Physics', 'Math'], qualification: 'Ph.D Physics', experience: 10, salary: 45000 });
    const teacher2 = await Teacher.create({ user: t2User._id, employeeId: 'TCH002', subjects: ['Chemistry', 'Biology'], qualification: 'M.Sc Chemistry', experience: 7, salary: 38000 });
    console.log('✅ Teachers created');

    // Create Classes
    const class1 = await Class.create({ name: 'JEE Batch A', subject: 'Physics', teacher: teacher1._id, fees: 3500, room: 'Room 101', schedule: { days: ['Mon', 'Wed', 'Fri'], startTime: '09:00', endTime: '11:00' } });
    const class2 = await Class.create({ name: 'NEET Batch B', subject: 'Chemistry', teacher: teacher2._id, fees: 3000, room: 'Room 102', schedule: { days: ['Tue', 'Thu', 'Sat'], startTime: '14:00', endTime: '16:00' } });
    console.log('✅ Classes created');

    // Create Students
    const s1User = await User.create({ name: 'Arjun Mehta', email: 'arjun@student.com', password: 'student123', role: 'student', phone: '9123456780' });
    const s2User = await User.create({ name: 'Priya Singh', email: 'priya@student.com', password: 'student123', role: 'student', phone: '9123456781' });
    const s3User = await User.create({ name: 'Rohit Verma', email: 'rohit@student.com', password: 'student123', role: 'student', phone: '9123456782' });

    const student1 = await Student.create({ user: s1User._id, rollNumber: 'STU001', class: class1._id, guardianName: 'Suresh Mehta', guardianPhone: '9000000001', performance: [{ subject: 'Physics', marks: 85, totalMarks: 100, exam: 'Unit Test 1' }, { subject: 'Math', marks: 92, totalMarks: 100, exam: 'Unit Test 1' }] });
    const student2 = await Student.create({ user: s2User._id, rollNumber: 'STU002', class: class2._id, guardianName: 'Anil Singh', guardianPhone: '9000000002', performance: [{ subject: 'Chemistry', marks: 78, totalMarks: 100, exam: 'Unit Test 1' }] });
    const student3 = await Student.create({ user: s3User._id, rollNumber: 'STU003', class: class1._id, guardianName: 'Vikram Verma', guardianPhone: '9000000003', performance: [{ subject: 'Physics', marks: 70, totalMarks: 100, exam: 'Unit Test 1' }] });

    // Update class student lists
    await Class.findByIdAndUpdate(class1._id, { $push: { students: { $each: [student1._id, student3._id] } } });
    await Class.findByIdAndUpdate(class2._id, { $push: { students: student2._id } });
    console.log('✅ Students created');

    // Create Fees
    const now = new Date();
    await Fee.insertMany([
      { student: student1._id, class: class1._id, amount: 3500, paidAmount: 3500, status: 'paid', month: 'December', year: 2024, dueDate: new Date(now.getFullYear(), now.getMonth(), 5), paidDate: new Date(), paymentMethod: 'online' },
      { student: student2._id, class: class2._id, amount: 3000, paidAmount: 0, status: 'pending', month: 'January', year: 2025, dueDate: new Date(now.getFullYear(), now.getMonth(), 10) },
      { student: student3._id, class: class1._id, amount: 3500, paidAmount: 1000, status: 'partial', month: 'January', year: 2025, dueDate: new Date(now.getFullYear(), now.getMonth() - 1, 5) },
      { student: student1._id, class: class1._id, amount: 3500, paidAmount: 3500, status: 'paid', month: 'November', year: 2024, dueDate: new Date(now.getFullYear(), now.getMonth() - 1, 5), paidDate: new Date(now.getFullYear(), now.getMonth() - 1, 3), paymentMethod: 'cash' },
    ]);
    console.log('✅ Fee records created');

    console.log('\n🎉 Seeding complete!');
    console.log('─────────────────────────────');
    console.log('Login credentials:');
    console.log('  Admin:   admin@coaching.com    / admin123');
    console.log('  Teacher: ramesh@coaching.com   / teacher123');
    console.log('  Student: arjun@student.com     / student123');
    console.log('─────────────────────────────');

    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
}

seed();
