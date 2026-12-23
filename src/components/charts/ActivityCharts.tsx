import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { CategoryPoint, DailyPoint } from '../../utils/calculations';
import { formatDisplayDate } from '../../utils/date';

interface WeeklyBarChartProps {
  data: DailyPoint[];
  isDark: boolean;
  height?: number;
}

export const WeeklyBarChart: React.FC<WeeklyBarChartProps> = ({
  data,
  isDark,
  height = 230,
}) => {
  const axisColor = isDark ? '#97b2a6' : '#587266';
  const gridColor = isDark ? '#21372f' : '#e6efe9';
  const tooltipBg = isDark ? '#152720' : '#ffffff';
  const tooltipBorder = isDark ? '#2d4b40' : '#cfe0d4';
  const barColor = isDark ? '#34d399' : '#16a34a';
  const todayBarColor = isDark ? '#a3e635' : '#0f6e3e';

  return (
    <div style={{ width: '100%', height }} aria-label="Seven-day activity minutes bar chart">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 8, left: -18, bottom: 2 }}>
          <CartesianGrid vertical={false} strokeDasharray="3 3" stroke={gridColor} />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: axisColor, fontSize: 12, fontWeight: 500 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
            tick={{ fill: axisColor, fontSize: 12 }}
          />
          <Tooltip
            cursor={{ fill: isDark ? 'rgba(52, 211, 153, 0.08)' : 'rgba(22, 163, 74, 0.07)' }}
            contentStyle={{
              backgroundColor: tooltipBg,
              borderColor: tooltipBorder,
              borderRadius: '12px',
              boxShadow: '0 8px 24px -8px rgba(0,0,0,0.2)',
              color: isDark ? '#edf6f1' : '#112a21',
              fontSize: '13px',
            }}
            labelFormatter={(_, payload) => {
              const item = payload?.[0]?.payload as DailyPoint | undefined;
              return item ? formatDisplayDate(item.date) : '';
            }}
            formatter={(value: unknown) => [`${Number(value)} min`, 'Active time']}
          />
          <Bar dataKey="minutes" radius={[10, 10, 4, 4]} maxBarSize={42}>
            {data.map((entry, idx) => (
              <Cell
                key={entry.date}
                fill={
                  entry.minutes === 0
                    ? isDark
                      ? '#1f362e'
                      : '#ddeae1'
                    : idx === data.length - 1
                      ? todayBarColor
                      : barColor
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

interface CategoryBarChartProps {
  data: CategoryPoint[];
  isDark: boolean;
  height?: number;
}

export const CategoryBarChart: React.FC<CategoryBarChartProps> = ({
  data,
  isDark,
  height = 230,
}) => {
  const axisColor = isDark ? '#97b2a6' : '#587266';
  const gridColor = isDark ? '#21372f' : '#e6efe9';
  const tooltipBg = isDark ? '#152720' : '#ffffff';
  const tooltipBorder = isDark ? '#2d4b40' : '#cfe0d4';

  return (
    <div style={{ width: '100%', height }} aria-label="Minutes by activity type bar chart">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 8, left: -18, bottom: 2 }}>
          <CartesianGrid vertical={false} strokeDasharray="3 3" stroke={gridColor} />
          <XAxis
            dataKey="type"
            axisLine={false}
            tickLine={false}
            tick={{ fill: axisColor, fontSize: 12, fontWeight: 500 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
            tick={{ fill: axisColor, fontSize: 12 }}
          />
          <Tooltip
            cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(17,42,33,0.04)' }}
            contentStyle={{
              backgroundColor: tooltipBg,
              borderColor: tooltipBorder,
              borderRadius: '12px',
              boxShadow: '0 8px 24px -8px rgba(0,0,0,0.2)',
              color: isDark ? '#edf6f1' : '#112a21',
              fontSize: '13px',
            }}
            formatter={(value: unknown, _name, item) => {
              const sessions = (item?.payload as CategoryPoint | undefined)?.sessions ?? 0;
              return [`${Number(value)} min (${sessions} ${sessions === 1 ? 'session' : 'sessions'})`, 'Total'];
            }}
          />
          <Bar dataKey="minutes" radius={[10, 10, 4, 4]} maxBarSize={42}>
            {data.map((entry) => (
              <Cell
                key={entry.type}
                fill={
                  entry.minutes === 0
                    ? isDark
                      ? '#1f362e'
                      : '#ddeae1'
                    : entry.color
                }
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
