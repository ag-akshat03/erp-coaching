'use client';
import { useEffect, useState } from 'react';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { Plus, CheckCircle } from 'lucide-react';

const statusBadge = { paid: 'badge-green', pending: 'badge-yellow', overdue: 'badge-red', partial: 'badge-gray' };

export default function FeesPage() {
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [payModal, setPayModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('');
  const [form, setForm] = useState({ student: '', class: '', amount: '', dueDate: '', month: '', year: new Date().getFullYear(), paymentMethod: 'cash' });
  const [payForm, setPayForm] = useState({ paidAmount: '', paymentMethod: 'cash', remarks: '' });

  const fetchFees = async () => {
    setLoading(true);
    try {
      const [f, s, c] = await Promise.all([
        api.get(`/fees${filter ? `?status=${filter}` : ''}`),
        api.get('/students'),
        api.get('/classes')
      ]);
      setFees(f.data);
      setStudents(s.data.students);
      setClasses(c.data);
    } catch { toast.error('Failed to load fees'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchFees(); }, [filter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/fees', { ...form, amount: Number(form.amount), year: Number(form.year) });
      toast.success('Fee record created');
      setShowModal(false);
      fetchFees();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handlePay = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/fees/${payModal._id}`, { ...payForm, paidAmount: Number(payForm.paidAmount) });
      toast.success('Payment recorded');
      setPayModal(null);
      fetchFees();
    } catch { toast.error('Failed to record payment'); }
    finally { setSaving(false); }
  };

  const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Fee Management</h1>
          <p className="text-sm text-gray-500 mt-0.5">{fees.length} records</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus size={15} /> Add Fee Record
        </button>
      </div>

      <div className="flex gap-2 mb-4">
        {['', 'pending', 'paid', 'partial', 'overdue'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${filter === s ? 'bg-primary text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}>
            {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              {['Student', 'Class', 'Amount', 'Paid', 'Due Date', 'Month', 'Status', 'Action'].map(h => (
                <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={8} className="text-center py-12 text-gray-400">Loading...</td></tr>
            ) : fees.length === 0 ? (
              <tr><td colSpan={8} className="text-center py-12 text-gray-400">No fee records</td></tr>
            ) : fees.map(f => (
              <tr key={f._id} className="border-b border-gray-50 hover:bg-gray-50">
                <td className="px-4 py-3 font-medium text-gray-900">{f.student?.user?.name || '—'}</td>
                <td className="px-4 py-3 text-gray-500">{f.class?.name || '—'}</td>
                <td className="px-4 py-3 font-medium">₹{f.amount?.toLocaleString()}</td>
                <td className="px-4 py-3 text-gray-600">₹{(f.paidAmount || 0).toLocaleString()}</td>
                <td className="px-4 py-3 text-gray-500">{new Date(f.dueDate).toLocaleDateString('en-IN')}</td>
                <td className="px-4 py-3 text-gray-500">{f.month || '—'}</td>
                <td className="px-4 py-3"><span className={statusBadge[f.status]}>{f.status}</span></td>
                <td className="px-4 py-3">
                  {f.status !== 'paid' && (
                    <button onClick={() => { setPayModal(f); setPayForm({ paidAmount: f.amount - (f.paidAmount || 0), paymentMethod: 'cash', remarks: '' }); }}
                      className="flex items-center gap-1 text-xs text-primary hover:underline font-medium">
                      <CheckCircle size={13} /> Pay
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
            <div className="p-6 border-b border-gray-100"><h2 className="font-semibold text-gray-900">Add Fee Record</h2></div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Student*</label>
                <select className="input" required value={form.student} onChange={e => setForm({...form, student: e.target.value})}>
                  <option value="">Select student</option>
                  {students.map(s => <option key={s._id} value={s._id}>{s.user?.name} ({s.rollNumber})</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Class</label>
                  <select className="input" value={form.class} onChange={e => setForm({...form, class: e.target.value})}>
                    <option value="">Select class</option>
                    {classes.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Amount (₹)*</label>
                  <input type="number" className="input" required value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Month</label>
                  <select className="input" value={form.month} onChange={e => setForm({...form, month: e.target.value})}>
                    <option value="">Select</option>
                    {months.map(m => <option key={m}>{m}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Due Date*</label>
                  <input type="date" className="input" required value={form.dueDate} onChange={e => setForm({...form, dueDate: e.target.value})} />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1 flex justify-center items-center gap-2">
                  {saving ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Create Record'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {payModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm">
            <div className="p-6 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">Record Payment</h2>
              <p className="text-xs text-gray-400 mt-0.5">Total due: ₹{(payModal.amount - (payModal.paidAmount || 0)).toLocaleString()}</p>
            </div>
            <form onSubmit={handlePay} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Amount Paid (₹)*</label>
                <input type="number" className="input" required value={payForm.paidAmount} onChange={e => setPayForm({...payForm, paidAmount: e.target.value})} />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Payment Method</label>
                <select className="input" value={payForm.paymentMethod} onChange={e => setPayForm({...payForm, paymentMethod: e.target.value})}>
                  <option value="cash">Cash</option>
                  <option value="online">Online</option>
                  <option value="cheque">Cheque</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Remarks</label>
                <input className="input" value={payForm.remarks} onChange={e => setPayForm({...payForm, remarks: e.target.value})} placeholder="Optional note" />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setPayModal(null)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1 flex justify-center items-center gap-2">
                  {saving ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Confirm Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
