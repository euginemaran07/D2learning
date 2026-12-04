import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

interface TrendPoint {
  month: string;
  enrollments: number;
  revenueInr: number;
}

interface AdminTrendsChartProps {
  data: TrendPoint[];
}

export const AdminTrendsChart: React.FC<AdminTrendsChartProps> = ({ data }) => {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="d2EnrGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#172347" stopOpacity={0.18} />
              <stop offset="95%" stopColor="#172347" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="d2RevGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#1E9E6A" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#1E9E6A" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E8EDF3" vertical={false} />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 11, fill: '#64748B', fontWeight: 600 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            yAxisId="left"
            tick={{ fontSize: 11, fill: '#64748B' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fontSize: 11, fill: '#1E9E6A' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`}
          />
          <Tooltip
            contentStyle={{
              borderRadius: '14px',
              border: '1px solid #E8EDF3',
              boxShadow: '0 8px 24px rgba(23,35,71,0.08)',
              fontSize: '12px',
            }}
          />
          <Area
            yAxisId="left"
            type="monotone"
            dataKey="enrollments"
            name="Enrollments"
            stroke="#172347"
            strokeWidth={2.5}
            fill="url(#d2EnrGrad)"
          />
          <Area
            yAxisId="right"
            type="monotone"
            dataKey="revenueInr"
            name="Revenue (₹)"
            stroke="#1E9E6A"
            strokeWidth={2.5}
            fill="url(#d2RevGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AdminTrendsChart;
