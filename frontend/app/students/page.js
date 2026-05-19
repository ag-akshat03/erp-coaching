'use client';
import { useEffect, useState } from 'react';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { Plus, Search, Pencil, Trash2, Eye } from 'lucide-react';
import Link from 'next/link';

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', rollNumber: '', guardianName: '', guardianPhone: '', address: '' });
  const [saving, setSaving] = useState(false);

  const fetch = async (q = '') => {
    setLoading(true);
    try {
      const { data } = await api.get(`/students?search=${q}`);
      setStudents(data.students);
    } catch (err) {
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    const t = setTimeout(() => fetch(e.target.value), 400);
    return () => clearTimeout(t);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/students', form);
      toast.success('Student added successfully');
      setShowModal(false);
      setForm({ name: '', email: '', password: '', phone: '', rollNumber: '', guardianName: '', guardianPhone: '', address: '' });
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add student');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this student? This cannot be undone.')) return;
    try {
      await api.delete(`/students/${id}`);
      toast.success('Student deleted');
      setStudents(students.filter(s => s._id !== id));
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Students</h1>
          <p className="text-sm text-gray-500 mt-0.5">{students.length} enrolled</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus size={15} /> Add Student
        </button>
      </div>

      <div className="card p-4 mb-4 flex items-center gap-3">
        <Search size={16} className="text-gray-400" />
        <input
          className="flex-1 text-sm outline-none bg-transparent placeholder-gray-400"
          placeholder="Search students by name..."
          value={search}
          onChange={handleSearch}
        />
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {['Roll No', 'Name', 'Email', 'Phone', 'Class', 'Status', 'Actions'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="text-center py-12 text-gray-400">Loading...</td></tr>
            ) : students.length === 0 ? (
              <tr><td colSpan={7} className="text-center py-12 text-gray-400">No students found</td></tr>
            ) : students.map(s => (
              <tr key={s._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-4 py-3 font-mono text-xs text-gray-600">{s.rollNumber}</td>
                <td className="px-4 py-3 font-medium text-gray-900">{s.user?.name}</td>
                <td className="px-4 py-3 text-gray-500">{s.user?.email}</td>
                <td className="px-4 py-3 text-gray-500">{s.user?.phone || '—'}</td>
                <td className="px-4 py-3 text-gray-500">{s.class?.name || '—'}</td>
                <td className="px-4 py-3">
                  <span className={s.isActive ? 'badge-green' : 'badge-gray'}>
                    {s.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Link href={`/students/${s._id}`} className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary-light rounded-lg transition-colors">
                      <Eye size={14} />
                    </Link>
                    <button onClick={() => handleDelete(s._id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Add New Student</h2>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Full Name*</label>
                  <input className="input" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Roll Number*</label>
                  <input className="input" required value={form.rollNumber} onChange={e => setForm({...form, rollNumber: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Email*</label>
                  <input type="email" className="input" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Password*</label>
                  <input type="password" className="input" required value={form.password} onChange={e => setForm({...form, password: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
                  <input className="input" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Guardian Name</label>
                  <input className="input" value={form.guardianName} onChange={e => setForm({...form, guardianName: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Guardian Phone</label>
                  <input className="input" value={form.guardianPhone} onChange={e => setForm({...form, guardianPhone: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Address</label>
                <textarea className="input resize-none" rows={2} value={form.address} onChange={e => setForm({...form, address: e.target.value})} />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1 flex justify-center items-center gap-2">
                  {saving ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Add Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
