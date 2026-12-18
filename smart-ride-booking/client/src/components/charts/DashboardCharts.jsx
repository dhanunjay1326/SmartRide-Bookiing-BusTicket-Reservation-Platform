import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell,
} from 'recharts';
import { money } from '../../utils/format.js';

const palette = ['#4f46e5', '#14b8a6', '#f59e0b', '#f43f5e', '#0ea5e9'];

export function RevenueChart({ data = [] }) {
  const rows = data.map((item) => ({ ...item, label: item.month.slice(5) }));
  return (
    <div className="card p-5">
      <h3 className="text-sm font-bold text-ink-900">Revenue trend</h3>
      <p className="text-xs text-ink-500">Last 6 months</p>
      <div className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={rows} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} stroke="#94a3b8" />
            <YAxis tickLine={false} axisLine={false} fontSize={11} stroke="#94a3b8" tickFormatter={(v) => `${v / 1000}k`} />
            <Tooltip formatter={(value) => [money(value), 'Revenue']} contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
            <Area type="monotone" dataKey="revenue" stroke="#4f46e5" strokeWidth={2.5} fill="url(#revenueFill)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function BookingsChart({ data = [] }) {
  const rows = data.map((item) => ({ ...item, label: item.month.slice(5) }));
  return (
    <div className="card p-5">
      <h3 className="text-sm font-bold text-ink-900">Bookings over time</h3>
      <p className="text-xs text-ink-500">Last 6 months</p>
      <div className="mt-4 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} stroke="#94a3b8" />
            <YAxis tickLine={false} axisLine={false} fontSize={11} stroke="#94a3b8" allowDecimals={false} />
            <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
            <Bar dataKey="count" fill="#14b8a6" radius={[6, 6, 0, 0]} maxBarSize={36} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function StatusChart({ data = [] }) {
  const rows = data.filter((item) => item.count > 0);
  return (
    <div className="card p-5">
      <h3 className="text-sm font-bold text-ink-900">Booking status</h3>
      <p className="text-xs text-ink-500">Current distribution</p>
      <div className="mt-2 h-56">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={rows} dataKey="count" nameKey="status" innerRadius={55} outerRadius={80} paddingAngle={3}>
              {rows.map((entry, index) => <Cell key={entry.status} fill={palette[index % palette.length]} />)}
            </Pie>
            <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
