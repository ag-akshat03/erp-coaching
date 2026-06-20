/**
 * Builder Pattern for Class Creation and Modification Payloads.
 */
export class ClassPayloadBuilder {
  constructor() {
    this.payload = {
      name: '',
      subject: '',
      teacher: '',
      fees: 0,
      room: '',
      schedule: {
        days: [],
        startTime: '',
        endTime: ''
      }
    };
  }

  setName(name) {
    this.payload.name = name;
    return this;
  }

  setSubject(subject) {
    this.payload.subject = subject;
    return this;
  }

  setTeacher(teacherId) {
    // If teacher ID is an empty string, set it as undefined (Mongoose handles optional refs this way)
    this.payload.teacher = teacherId || undefined;
    return this;
  }

  setFees(fees) {
    this.payload.fees = Number(fees) || 0;
    return this;
  }

  setRoom(room) {
    this.payload.room = room;
    return this;
  }

  setSchedule(daysStr, startTime, endTime) {
    const days = daysStr
      ? daysStr
          .split(',')
          .map((d) => d.trim())
          .filter(Boolean)
      : [];
    this.payload.schedule = { days, startTime, endTime };
    return this;
  }

  build() {
    return this.payload;
  }
}

/**
 * Builder Pattern for Teacher Registration and Modification Payloads.
 */
export class TeacherPayloadBuilder {
  constructor() {
    this.payload = {
      name: '',
      email: '',
      password: '',
      phone: '',
      employeeId: '',
      subjects: [],
      qualification: '',
      experience: 0,
      salary: 0
    };
  }

  setBasicInfo(name, email, password, phone) {
    this.payload.name = name;
    this.payload.email = email;
    if (password) {
      this.payload.password = password;
    } else {
      // Remove password field if editing and password is not provided/changed
      delete this.payload.password;
    }
    this.payload.phone = phone;
    return this;
  }

  setProfessionalInfo(employeeId, qualification, experience, salary) {
    this.payload.employeeId = employeeId;
    this.payload.qualification = qualification;
    this.payload.experience = Number(experience) || 0;
    this.payload.salary = Number(salary) || 0;
    return this;
  }

  setSubjects(subjectsStr) {
    this.payload.subjects = subjectsStr
      ? subjectsStr
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];
    return this;
  }

  build() {
    return this.payload;
  }
}
