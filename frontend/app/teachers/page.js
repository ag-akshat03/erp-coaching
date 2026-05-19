'use client';
import { useEffect, useState } from 'react';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';

export default function TeachersPage() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', employeeId: '', subjects: '', qualification: '', experience: 0, salary: '' });

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/teachers');
      setTeachers(data);
    } catch { toast.error('Failed to load teachers'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchTeachers(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, subjects: form.subjects.split(',').map(s => s.trim()).filter(Boolean) };
      await api.post('/teachers', payload);
      toast.success('Teacher added');
      setShowModal(false);
      setForm({ name: '', email: '', password: '', phone: '', employeeId: '', subjects: '', qualification: '', experience: 0, salary: '' });
      fetchTeachers();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add teacher');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this teacher?')) return;
    try {
      await api.delete(`/teachers/${id}`);
      toast.success('Teacher deleted');
      setTeachers(teachers.filter(t => t._id !== id));
    } catch { toast.error('Delete failed'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Teachers</h1>
          <p className="text-sm text-gray-500 mt-0.5">{teachers.length} on staff</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus size={15} /> Add Teacher
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <p className="text-gray-400 col-span-3 text-center py-12">Loading...</p>
        ) : teachers.length === 0 ? (
          <p className="text-gray-400 col-span-3 text-center py-12">No teachers yet</p>
        ) : teachers.map(t => (
          <div key={t._id} className="card p-5">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-semibold text-sm">
                  {t.user?.name?.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{t.user?.name}</p>
                  <p className="text-xs text-gray-400">{t.employeeId}</p>
                </div>
              </div>
              <button onClick={() => handleDelete(t._id)} className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg">
                <Trash2 size={13} />
              </button>
            </div>
            <p className="text-xs text-gray-500 mb-2">{t.user?.email}</p>
            <div className="flex flex-wrap gap-1 mb-3">
              {t.subjects?.map(s => <span key={s} className="badge-green">{s}</span>)}
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 border-t border-gray-50 pt-3">
              <span>{t.qualification || '—'}</span>
              <span>{t.experience} yrs exp</span>
              <span>₹{t.salary?.toLocaleString() || '—'}/mo</span>
              <span className={t.isActive ? 'text-primary' : 'text-gray-400'}>{t.isActive ? 'Active' : 'Inactive'}</span>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Add New Teacher</h2>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {[
                  ['Full Name*', 'name', 'text', true],
                  ['Employee ID*', 'employeeId', 'text', true],
                  ['Email*', 'email', 'email', true],
                  ['Password*', 'password', 'password', true],
                  ['Phone', 'phone', 'text', false],
                  ['Qualification', 'qualification', 'text', false],
                ].map(([label, key, type, req]) => (
                  <div key={key}>
                    <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
                    <input type={type} className="input" required={req} value={form[key]} onChange={e => setForm({...form, [key]: e.target.value})} />
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Experience (yrs)</label>
                  <input type="number" className="input" value={form.experience} onChange={e => setForm({...form, experience: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Salary (₹)</label>
                  <input type="number" className="input" value={form.salary} onChange={e => setForm({...form, salary: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Subjects (comma separated)</label>
                <input className="input" placeholder="Math, Physics, Chemistry" value={form.subjects} onChange={e => setForm({...form, subjects: e.target.value})} />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1 flex justify-center items-center gap-2">
                  {saving ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Add Teacher'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
