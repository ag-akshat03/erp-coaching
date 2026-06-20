'use client';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import api from '../../../lib/api';
import { useAuth } from '../../../lib/AuthContext';
import toast from 'react-hot-toast';
import { ArrowLeft, User, Calendar, BookOpen, MapPin, Phone, Mail, Award, Plus, X } from 'lucide-react';

export default function StudentDetailsPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const router = useRouter();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPerfModal, setShowPerfModal] = useState(false);
  const [savingPerf, setSavingPerf] = useState(false);
  const [perfForm, setPerfForm] = useState({ subject: '', exam: '', marks: '', totalMarks: '' });

  const fetchStudent = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/students/${id}`);
      setStudent(data);
    } catch (err) {
      toast.error('Failed to load student details');
      router.push('/students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchStudent();
  }, [id]);

  const handleAddPerformance = async (e) => {
    e.preventDefault();
    setSavingPerf(true);
    try {
      const payload = {
        subject: perfForm.subject,
        exam: perfForm.exam,
        marks: Number(perfForm.marks),
        totalMarks: Number(perfForm.totalMarks)
      };

      await api.post(`/students/${id}/performance`, payload);
      toast.success('Performance record added');
      setShowPerfModal(false);
      setPerfForm({ subject: '', exam: '', marks: '', totalMarks: '' });
      fetchStudent();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add record');
    } finally {
      setSavingPerf(false);
    }
  };

  const isStaff = user?.role === 'admin' || user?.role === 'teacher';

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!student) {
    return (
      <div className="card p-8 text-center text-gray-500">
        <p>Student not found.</p>
        <Link href="/students" className="text-primary hover:underline mt-2 inline-block">Go back to directory</Link>
      </div>
    );
  }

  // Calculate average performance percentage
  const totalObtained = student.performance?.reduce((sum, p) => sum + p.marks, 0) || 0;
  const totalPossible = student.performance?.reduce((sum, p) => sum + p.totalMarks, 0) || 0;
  const averagePercentage = totalPossible > 0 ? Math.round((totalObtained / totalPossible) * 100) : null;

  return (
    <div className="space-y-6">
      {/* Header back navigation */}
      <div className="flex items-center gap-3">
        <Link href="/students" className="p-2 bg-white border border-gray-100 hover:bg-gray-50 rounded-xl transition-colors text-gray-600">
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Student Profile</h1>
          <p className="text-xs text-gray-400">Detailed overview of enrollment and performance metrics</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Student Bio info */}
        <div className="lg:col-span-1 space-y-6">
          <div className="card p-6 text-center">
            <div className="w-20 h-20 mx-auto rounded-2xl bg-primary-light flex items-center justify-center text-primary font-bold text-2xl mb-4">
              {student.user?.name?.charAt(0).toUpperCase()}
            </div>
            <h2 className="text-lg font-bold text-gray-900">{student.user?.name}</h2>
            <p className="font-mono text-xs text-gray-400 mt-0.5">{student.rollNumber}</p>
            <div className="mt-3">
              <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full ${student.isActive ? 'badge-green' : 'badge-gray'}`}>
                {student.isActive ? 'Active Status' : 'Inactive'}
              </span>
            </div>
          </div>

          <div className="card p-6 space-y-4">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Contact & Bio</h3>
            <div className="space-y-3 text-sm text-gray-600">
              <div className="flex items-center gap-3">
                <Mail size={15} className="text-gray-400 shrink-0" />
                <span className="truncate">{student.user?.email || '—'}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone size={15} className="text-gray-400 shrink-0" />
                <span>{student.user?.phone || '—'}</span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar size={15} className="text-gray-400 shrink-0" />
                <div>
                  <p className="text-xs text-gray-400">Date of Birth</p>
                  <p className="font-medium text-gray-700">
                    {student.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString('en-IN') : '—'}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin size={15} className="text-gray-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-gray-400">Address</p>
                  <p className="text-gray-700 leading-snug">{student.address || '—'}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card p-6 space-y-4">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Guardian Information</h3>
            <div className="space-y-3 text-sm text-gray-600">
              <div>
                <p className="text-xs text-gray-400">Guardian Name</p>
                <p className="font-medium text-gray-800">{student.guardianName || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400">Guardian Phone</p>
                <p className="font-medium text-gray-800">{student.guardianPhone || '—'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Class Enrollment + Performance List */}
        <div className="lg:col-span-2 space-y-6">
          {/* Class Card */}
          <div className="card p-6">
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-4">Class Enrollment</h3>
            {student.class ? (
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-purple-50 flex items-center justify-center text-purple-600">
                    <BookOpen size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 text-base">{student.class.name}</h4>
                    <p className="text-xs text-gray-500 mt-0.5">{student.class.subject} Course</p>
                    {student.class.schedule?.startTime && (
                      <div className="flex items-center gap-2 mt-2 text-xs text-gray-400">
                        <Calendar size={12} />
                        <span>
                          {student.class.schedule.days?.join(', ')} ({student.class.schedule.startTime} – {student.class.schedule.endTime})
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                {student.class.room && (
                  <div className="text-right text-xs">
                    <p className="text-gray-400">Room Location</p>
                    <p className="font-bold text-gray-700 mt-0.5">{student.class.room}</p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-gray-400 text-center py-4">Not enrolled in any classes yet.</p>
            )}
          </div>

          {/* Performance Card */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Academic Performance</h3>
                {averagePercentage !== null && (
                  <p className="text-xs text-gray-500 mt-0.5">Average Score: <strong className="text-primary">{averagePercentage}%</strong></p>
                )}
              </div>
              {isStaff && (
                <button onClick={() => setShowPerfModal(true)} className="btn-primary flex items-center gap-1.5 py-1.5 text-xs">
                  <Plus size={14} /> Add Marks
                </button>
              )}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Exam</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Subject</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Marks</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Percentage</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {!student.performance || student.performance.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-8 text-gray-400">No performance records added yet</td>
                    </tr>
                  ) : (
                    student.performance.map((p, idx) => {
                      const percent = p.totalMarks > 0 ? Math.round((p.marks / p.totalMarks) * 100) : 0;
                      return (
                        <tr key={p._id || idx} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 font-medium text-gray-900">{p.exam}</td>
                          <td className="px-4 py-3 text-gray-600">{p.subject}</td>
                          <td className="px-4 py-3 font-mono text-gray-700">{p.marks} / {p.totalMarks}</td>
                          <td className="px-4 py-3">
                            <span className={`inline-block font-semibold px-2 py-0.5 rounded-full text-xs ${percent >= 75 ? 'bg-green-50 text-green-700' : percent >= 45 ? 'bg-yellow-50 text-yellow-700' : 'bg-red-50 text-red-700'}`}>
                              {percent}%
                            </span>
                          </td>
                          <td className="px-4 py-3 text-gray-400">
                            {p.date ? new Date(p.date).toLocaleDateString('en-IN') : '—'}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Add Performance Modal */}
      {showPerfModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">Add Academic Record</h2>
              <button onClick={() => setShowPerfModal(false)} className="text-gray-400 hover:text-gray-600">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleAddPerformance} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Exam Name*</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Unit Test 1, Midterm"
                  className="input"
                  value={perfForm.exam}
                  onChange={(e) => setPerfForm({ ...perfForm, exam: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Subject*</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Physics, Chemistry"
                  className="input"
                  value={perfForm.subject}
                  onChange={(e) => setPerfForm({ ...perfForm, subject: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Marks Obtained*</label>
                  <input
                    type="number"
                    required
                    placeholder="85"
                    className="input"
                    value={perfForm.marks}
                    onChange={(e) => setPerfForm({ ...perfForm, marks: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Total Marks*</label>
                  <input
                    type="number"
                    required
                    placeholder="100"
                    className="input"
                    value={perfForm.totalMarks}
                    onChange={(e) => setPerfForm({ ...perfForm, totalMarks: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowPerfModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={savingPerf} className="btn-primary flex-1 flex justify-center items-center gap-2">
                  {savingPerf ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Record Marks'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
