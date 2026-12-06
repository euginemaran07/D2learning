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
              <stop offset="5%" stopColor="#11522b" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#11522b" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="d2RevGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3c9961" stopOpacity={0.24} />
              <stop offset="95%" stopColor="#3c9961" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--border-subtle)"
            vertical={false}
          />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 11, fill: 'var(--text-muted)', fontWeight: 600 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            yAxisId="left"
            tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fontSize: 11, fill: 'var(--accent-secondary)' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`}
          />
          <Tooltip
            contentStyle={{
              borderRadius: '14px',
              backgroundColor: 'var(--surface-card)',
              border: '1px solid var(--border-default)',
              color: 'var(--text-primary)',
              boxShadow: 'var(--shadow-elevated)',
              fontSize: '12px',
            }}
          />
          <Area
            yAxisId="left"
            type="monotone"
            dataKey="enrollments"
            name="Enrollments"
            stroke="#11522b"
            strokeWidth={2.5}
            fill="url(#d2EnrGrad)"
          />
          <Area
            yAxisId="right"
            type="monotone"
            dataKey="revenueInr"
            name="Revenue (₹)"
            stroke="#3c9961"
            strokeWidth={2.5}
            fill="url(#d2RevGrad)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AdminTrendsChart;
