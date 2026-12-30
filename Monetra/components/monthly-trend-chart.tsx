'use client';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  CartesianGrid,
  Tooltip,
  YAxis,
} from 'recharts';
import { formatRupiah } from '@/lib/format';

export interface MonthlyTrendPoint {
  month: string;
  income: number;
  expense: number;
}

export function MonthlyTrendChart({
  data,
  isDark,
  masked,
}: {
  data: MonthlyTrendPoint[];
  isDark: boolean;
  masked: boolean;
}) {
  const incomeColor = isDark ? '#34D399' : '#047857';
  const expenseColor = isDark ? '#FB7185' : '#BE123C';
  const gridColor = isDark ? '#2F3032' : '#E0E2EA';
  const axisColor = isDark ? '#C3C6CE' : '#43474D';

  return (
    <div className="w-full h-48 sm:h-60">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} barGap={4} margin={{ top: 10, right: 6, left: 6, bottom: 0 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke={gridColor}
            opacity={0.7}
          />
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: axisColor, fontSize: 12, fontWeight: 500 }}
            dy={6}
          />
          <YAxis hide />
          <Tooltip
            cursor={{ fill: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(15,41,66,0.04)' }}
            content={({ active, payload, label }) => {
              if (!active || !payload || payload.length === 0) return null;
              const inc = Number(payload.find((p) => p.dataKey === 'income')?.value ?? 0);
              const exp = Number(payload.find((p) => p.dataKey === 'expense')?.value ?? 0);
              return (
                <div className="rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 shadow-lg text-xs">
                  <p className="font-semibold text-light-on-surface dark:text-dark-on-surface mb-1">
                    {label} 2026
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
          <Bar
            dataKey="income"
            fill={incomeColor}
            radius={[6, 6, 2, 2]}
            maxBarSize={20}
            isAnimationActive={false}
          />
          <Bar
            dataKey="expense"
            fill={expenseColor}
            radius={[6, 6, 2, 2]}
            maxBarSize={20}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
