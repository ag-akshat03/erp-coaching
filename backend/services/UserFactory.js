const User = require('../models/User');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');

class UserFactory {
  /**
   * Registers a user and their associated role profile.
   * @param {string} role - 'student' or 'teacher'
   * @param {object} userData - Core User model fields (name, email, password, phone)
   * @param {object} profileData - Role-specific profile fields
   * @returns {Promise<object>} The instantiated profile document
   */
  static async register(role, userData, profileData) {
    // 1. Create base user credential first
    const user = await User.create(userData);

    // 2. Instantiate and connect specific profile based on role
    if (role === 'student') {
      return await Student.create({
        user: user._id,
        ...profileData
      });
    } else if (role === 'teacher') {
      return await Teacher.create({
        user: user._id,
        ...profileData
      });
    } else {
      throw new Error(`Unsupported registration role: ${role}`);
    }
  }
}

module.exports = UserFactory;
