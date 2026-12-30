'use client';

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  CartesianGrid,
  Tooltip,
  YAxis,
} from 'recharts';
import { formatRupiah } from '@/lib/format';

export interface CashflowPoint {
  label: string;
  income: number;
  expense: number;
}

export function CashflowChart({
  data,
  isDark,
  masked,
}: {
  data: CashflowPoint[];
  isDark: boolean;
  masked: boolean;
}) {
  const incomeColor = isDark ? '#34D399' : '#047857';
  const expenseColor = isDark ? '#FB7185' : '#BE123C';
  const gridColor = isDark ? '#2F3032' : '#E0E2EA';
  const axisColor = isDark ? '#C3C6CE' : '#43474D';

  return (
    <div className="w-full h-44 sm:h-52">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 12, left: 12, bottom: 2 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke={gridColor}
            opacity={0.7}
          />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: axisColor, fontSize: 12, fontWeight: 500 }}
            dy={6}
          />
          <YAxis hide domain={['auto', 'auto']} />
          <Tooltip
            cursor={{ stroke: gridColor, strokeWidth: 1 }}
            content={({ active, payload, label }) => {
              if (!active || !payload || payload.length === 0) return null;
              const inc = Number(payload.find((p) => p.dataKey === 'income')?.value ?? 0);
              const exp = Number(payload.find((p) => p.dataKey === 'expense')?.value ?? 0);
              return (
                <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 shadow-lg text-xs">
                  <p className="font-semibold text-light-on-surface dark:text-dark-on-surface mb-1">
                    {label}
                  </p>
                  <p className="tabular-nums text-light-income dark:text-dark-income">
                    Masuk: {formatRupiah(inc, masked)}
                  </p>
                  <p className="tabular-nums text-light-expense dark:text-dark-expense">
                    Keluar: {formatRupiah(exp, masked)}
                  </p>
                </div>
              );
            }}
          />
          <Line
            type="monotone"
            dataKey="income"
            stroke={incomeColor}
            strokeWidth={2.5}
            dot={{ r: 3.5, fill: incomeColor, strokeWidth: 0 }}
            activeDot={{ r: 5.5, fill: incomeColor, strokeWidth: 0 }}
            isAnimationActive={false}
          />
          <Line
            type="monotone"
            dataKey="expense"
            stroke={expenseColor}
            strokeWidth={2.5}
            dot={{ r: 3.5, fill: expenseColor, strokeWidth: 0 }}
            activeDot={{ r: 5.5, fill: expenseColor, strokeWidth: 0 }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
