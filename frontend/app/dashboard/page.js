'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '../../lib/AuthContext';
import api from '../../lib/api';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale,
  BarElement, Title, Tooltip, Legend
} from 'chart.js';
import { Users, GraduationCap, BookOpen, IndianRupee, AlertCircle } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="card p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value ?? '—'}</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role === 'admin') {
      api.get('/dashboard/stats')
        .then(r => setStats(r.data))
        .catch(console.error)
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  const chartData = stats ? {
    labels: stats.monthlyRevenue.map(m => m.month),
    datasets: [{
      label: 'Revenue (₹)',
      data: stats.monthlyRevenue.map(m => m.revenue),
      backgroundColor: '#1D9E75',
      borderRadius: 6,
    }]
  } : null;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900">
          Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-gray-500 text-sm mt-1">Here's what's happening today</p>
      </div>

      {user?.role === 'admin' && (
        <>
          {loading ? (
            <div className="flex items-center justify-center h-40">
              <div className="w-7 h-7 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <StatCard icon={GraduationCap} label="Total Students" value={stats?.totalStudents} color="bg-primary" />
                <StatCard icon={Users} label="Teachers" value={stats?.totalTeachers} color="bg-blue-500" />
                <StatCard icon={BookOpen} label="Classes" value={stats?.totalClasses} color="bg-purple-500" />
                <StatCard icon={IndianRupee} label="Total Revenue" value={`₹${(stats?.totalRevenue || 0).toLocaleString()}`} color="bg-amber-500" />
              </div>

              {stats?.pendingFees > 0 && (
                <div className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-xl p-4 mb-6 text-sm text-red-700">
                  <AlertCircle size={16} />
                  <span>Pending fees: <strong>₹{stats.pendingFees.toLocaleString()}</strong> yet to be collected.</span>
                </div>
              )}

              <div className="card p-5">
                <h2 className="text-sm font-semibold text-gray-700 mb-4">Monthly Revenue (Last 6 months)</h2>
                {chartData && (
                  <Bar
                    data={chartData}
                    options={{
                      responsive: true,
                      plugins: { legend: { display: false } },
                      scales: {
                        y: { beginAtZero: true, grid: { color: '#f3f4f6' } },
                        x: { grid: { display: false } }
                      }
                    }}
                  />
                )}
              </div>
            </>
          )}
        </>
      )}

      {user?.role !== 'admin' && (
        <div className="card p-10 text-center text-gray-400">
          <p className="text-lg font-medium">Welcome to Coaching ERP</p>
          <p className="text-sm mt-1">Use the sidebar to navigate.</p>
        </div>
      )}
    </div>
  );
}
