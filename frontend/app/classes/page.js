'use client';
import { useEffect, useState } from 'react';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, Clock, Users, Pencil } from 'lucide-react';
import { ClassPayloadBuilder } from '../../lib/PayloadBuilders';

export default function ClassesPage() {
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', subject: '', teacher: '', fees: '', room: '', 'schedule.days': '', 'schedule.startTime': '', 'schedule.endTime': '' });

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [cls, tch] = await Promise.all([api.get('/classes'), api.get('/teachers')]);
      setClasses(cls.data);
      setTeachers(tch.data);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const handleOpenCreateModal = () => {
    setEditingId(null);
    setForm({ name: '', subject: '', teacher: '', fees: '', room: '', 'schedule.days': '', 'schedule.startTime': '', 'schedule.endTime': '' });
    setShowModal(true);
  };

  const handleOpenEditModal = (c) => {
    setEditingId(c._id);
    setForm({
      name: c.name || '',
      subject: c.subject || '',
      teacher: c.teacher?._id || '',
      fees: c.fees || '',
      room: c.room || '',
      'schedule.days': c.schedule?.days ? c.schedule.days.join(', ') : '',
      'schedule.startTime': c.schedule?.startTime || '',
      'schedule.endTime': c.schedule?.endTime || ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Use LLD Builder Pattern to construct the request payload cleanly
      const payload = new ClassPayloadBuilder()
        .setName(form.name)
        .setSubject(form.subject)
        .setTeacher(form.teacher)
        .setFees(form.fees)
        .setRoom(form.room)
        .setSchedule(form['schedule.days'], form['schedule.startTime'], form['schedule.endTime'])
        .build();

      if (editingId) {
        await api.put(`/classes/${editingId}`, payload);
        toast.success('Class updated');
      } else {
        await api.post('/classes', payload);
        toast.success('Class created');
      }
      setShowModal(false);
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this class?')) return;
    try { await api.delete(`/classes/${id}`); setClasses(classes.filter(c => c._id !== id)); toast.success('Deleted'); }
    catch { toast.error('Delete failed'); }
  };

  const dayColors = { Mon: 'bg-blue-50 text-blue-700', Tue: 'bg-purple-50 text-purple-700', Wed: 'bg-green-50 text-green-700', Thu: 'bg-yellow-50 text-yellow-700', Fri: 'bg-red-50 text-red-700', Sat: 'bg-pink-50 text-pink-700', Sun: 'bg-gray-50 text-gray-700' };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Classes</h1>
          <p className="text-sm text-gray-500 mt-0.5">{classes.length} active</p>
        </div>
        <button onClick={handleOpenCreateModal} className="btn-primary flex items-center gap-2">
          <Plus size={15} /> New Class
        </button>
      </div>

      {loading ? <p className="text-gray-400 text-center py-12">Loading...</p> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {classes.map(c => (
            <div key={c._id} className="card p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-semibold text-gray-900">{c.name}</p>
                  <span className="badge-green mt-1 inline-block">{c.subject}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleOpenEditModal(c)} className="p-1.5 text-gray-400 hover:text-primary hover:bg-primary-light rounded-lg transition-colors">
                    <Pencil size={13} />
                  </button>
                  <button onClick={() => handleDelete(c._id)} className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              <div className="space-y-2 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <Users size={13} />
                  <span>{c.students?.length || 0} students · {c.teacher?.user?.name || 'No teacher'}</span>
                </div>
                {c.schedule?.startTime && (
                  <div className="flex items-center gap-2">
                    <Clock size={13} />
                    <span>{c.schedule.startTime} – {c.schedule.endTime}</span>
                  </div>
                )}
                {c.schedule?.days?.length > 0 && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {c.schedule.days.map(d => (
                      <span key={d} className={`text-xs px-2 py-0.5 rounded-full font-medium ${dayColors[d] || 'bg-gray-50 text-gray-600'}`}>{d}</span>
                    ))}
                  </div>
                )}
                {c.fees > 0 && <p className="font-medium text-gray-700 pt-1">₹{c.fees.toLocaleString()}/month</p>}
                {c.room && <p className="text-xs text-gray-400">Room: {c.room}</p>}
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">{editingId ? 'Edit Class Details' : 'Create New Class'}</h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Class Name*</label>
                  <input className="input" required value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="JEE Batch A" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Subject*</label>
                  <input className="input" required value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} placeholder="Physics" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Teacher</label>
                  <select className="input" value={form.teacher} onChange={e => setForm({...form, teacher: e.target.value})}>
                    <option value="">— Select Teacher —</option>
                    {teachers.map(t => <option key={t._id} value={t._id}>{t.user?.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Monthly Fees (₹)</label>
                  <input type="number" className="input" value={form.fees} onChange={e => setForm({...form, fees: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Start Time</label>
                  <input type="time" className="input" value={form['schedule.startTime']} onChange={e => setForm({...form, 'schedule.startTime': e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">End Time</label>
                  <input type="time" className="input" value={form['schedule.endTime']} onChange={e => setForm({...form, 'schedule.endTime': e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Room</label>
                  <input className="input" value={form.room} onChange={e => setForm({...form, room: e.target.value})} placeholder="Room 101" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Days (comma separated)</label>
                <input className="input" value={form['schedule.days']} onChange={e => setForm({...form, 'schedule.days': e.target.value})} placeholder="Mon, Wed, Fri" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1 flex justify-center items-center gap-2">
                  {saving ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : (editingId ? 'Save Changes' : 'Create Class')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
