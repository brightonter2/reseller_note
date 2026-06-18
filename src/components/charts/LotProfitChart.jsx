import {
  ResponsiveContainer, BarChart, Bar, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts';
import { fmt } from '../../utils/calculations';
import { POSITIVE, NEGATIVE } from './chartColors';

const axisTick = { fontSize: 11, fill: '#94a3b8' };

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-100 px-3 py-2 text-xs">
      <p className="font-semibold text-slate-700">{d.name}</p>
      <p className={d.profit >= 0 ? 'text-emerald-600' : 'text-rose-500'}>
        กำไร {d.profit >= 0 ? '+' : ''}{fmt.thb(d.profit)}
      </p>
      <p className="text-slate-400">มาร์จิ้น {fmt.pct(d.margin)}</p>
    </div>
  );
}

export default function LotProfitChart({ data, onSelect }) {
  if (!data.length) {
    return <div className="h-64 flex items-center justify-center text-sm text-slate-400">ยังไม่มีข้อมูล Lot</div>;
  }
  const height = Math.max(200, data.length * 38 + 20);
  return (
    <ResponsiveContainer width="100%" height={height} minWidth={0}>
      <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
        <XAxis type="number" tick={axisTick} axisLine={false} tickLine={false}
          tickFormatter={v => v >= 1000 || v <= -1000 ? `${Math.round(v / 1000)}k` : v} />
        <YAxis type="category" dataKey="name" tick={axisTick} axisLine={false} tickLine={false} width={90} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
        <Bar dataKey="profit" radius={[0, 6, 6, 0]} maxBarSize={26}
          onClick={(d) => onSelect?.(d.id)} className={onSelect ? 'cursor-pointer' : ''}>
          {data.map(d => (
            <Cell key={d.id} fill={d.profit >= 0 ? POSITIVE : NEGATIVE} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
