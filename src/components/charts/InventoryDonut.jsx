import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { fmt } from '../../utils/calculations';
import { STATUS_HEX } from './chartColors';

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-100 px-3 py-2 text-xs">
      <p className="font-semibold text-slate-700">{d.name}</p>
      <p className="text-slate-500">{d.value} ชิ้น</p>
    </div>
  );
}

export default function InventoryDonut({ breakdown }) {
  const data = Object.entries(breakdown.counts)
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({ name, value }));

  if (!data.length) {
    return <div className="h-56 flex items-center justify-center text-sm text-slate-400">ยังไม่มีสินค้า</div>;
  }

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4">
      <div className="relative shrink-0" style={{ width: 180, height: 180 }}>
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name"
              innerRadius={58} outerRadius={84} paddingAngle={2} stroke="none">
              {data.map(d => <Cell key={d.name} fill={STATUS_HEX[d.name] || '#cbd5e1'} />)}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-2xl font-bold text-slate-800">{fmt.pct(breakdown.sellThrough)}</span>
          <span className="text-[11px] text-slate-400">sell-through</span>
        </div>
      </div>
      <ul className="flex-1 w-full space-y-2">
        {data.map(d => (
          <li key={d.name} className="flex items-center gap-2 text-sm">
            <span className="w-3 h-3 rounded-full shrink-0" style={{ background: STATUS_HEX[d.name] || '#cbd5e1' }} />
            <span className="text-slate-600 flex-1">{d.name}</span>
            <span className="font-semibold text-slate-800">{d.value}</span>
            <span className="text-xs text-slate-400 w-12 text-right">
              {fmt.pct(breakdown.total > 0 ? (d.value / breakdown.total) * 100 : 0)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
