import {
  ResponsiveContainer, ComposedChart, Bar, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts';
import { fmt } from '../../utils/calculations';
import { REVENUE, POSITIVE } from './chartColors';

const axisTick = { fontSize: 11, fill: '#94a3b8' };

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-100 px-3 py-2 text-xs">
      <p className="font-semibold text-slate-700 mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.dataKey} style={{ color: p.color }} className="font-medium">
          {p.name}: {fmt.thb(p.value)}
        </p>
      ))}
      {payload[0]?.payload?.soldCount != null && (
        <p className="text-slate-400 mt-0.5">ขาย {payload[0].payload.soldCount} ชิ้น</p>
      )}
    </div>
  );
}

export default function MonthlyChart({ data }) {
  if (!data.length) {
    return <div className="h-64 flex items-center justify-center text-sm text-slate-400">ยังไม่มียอดขายที่บันทึกวันที่</div>;
  }
  return (
    <ResponsiveContainer width="100%" height={280} minWidth={0}>
      <ComposedChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis dataKey="label" tick={axisTick} axisLine={false} tickLine={false} />
        <YAxis tick={axisTick} axisLine={false} tickLine={false}
          tickFormatter={v => v >= 1000 ? `${Math.round(v / 1000)}k` : v} width={40} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="revenue" name="รายได้" fill={REVENUE} radius={[6, 6, 0, 0]} maxBarSize={40} />
        <Line dataKey="profit" name="กำไร" stroke={POSITIVE} strokeWidth={2.5} dot={{ r: 3 }} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
