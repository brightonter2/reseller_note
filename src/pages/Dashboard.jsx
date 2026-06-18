import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { TrendingUp, PieChart as PieIcon, Clock, BarChart3 } from 'lucide-react';
import {
  calcDashboard, calcMonthlyStats, calcInventoryBreakdown, calcStockAging, fmt,
} from '../utils/calculations';
import { ITEM_STATUSES } from '../components/StatusBadge';
import StatusBadge from '../components/StatusBadge';
import MonthlyChart from '../components/charts/MonthlyChart';
import LotProfitChart from '../components/charts/LotProfitChart';
import InventoryDonut from '../components/charts/InventoryDonut';
import collections from '../data/uvuCollections.json';

function StatCard({ label, value, sub, color = 'slate' }) {
  const colors = {
    slate: 'text-slate-800',
    green: 'text-emerald-600',
    red: 'text-rose-500',
    indigo: 'text-indigo-600',
    amber: 'text-amber-600',
  };
  return (
    <div className="stat-card">
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`text-lg font-bold ${colors[color]}`}>{value}</p>
      {sub && <p className="text-xs text-slate-400">{sub}</p>}
    </div>
  );
}

function SectionCard({ title, Icon, action, children }) {
  return (
    <div className="card overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
        <h2 className="font-semibold text-slate-800 flex items-center gap-2">
          {Icon && <Icon size={16} className="text-indigo-500" />} {title}
        </h2>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}

export default function Dashboard({ store, navigate }) {
  const { lots, items } = store;
  const [params, setParams] = useSearchParams();

  // ── ฟิลเตอร์ (เก็บใน URL query → แชร์/เปิด tab ใหม่ได้) ──────────────
  const filterLot    = params.get('lot')    || 'all';
  const filterDrop   = params.get('drop')   || '';
  const filterStatus = params.get('status') || 'all';
  const monthFrom    = params.get('from')   || '';
  const monthTo      = params.get('to')     || '';

  function setFilter(key, value) {
    setParams(prev => {
      const next = new URLSearchParams(prev);
      if (!value || value === 'all') next.delete(key);
      else next.set(key, value);
      return next;
    }, { replace: true });
  }
  const hasFilter = filterLot !== 'all' || filterDrop || filterStatus !== 'all' || monthFrom || monthTo;
  function clearFilters() { setParams(new URLSearchParams(), { replace: true }); }

  // ตัวเลือกเดือนจาก saleDate ที่มีจริง
  const monthOptions = useMemo(() => {
    const set = new Set(items.filter(i => i.saleDate).map(i => i.saleDate.slice(0, 7)));
    return [...set].sort();
  }, [items]);

  // ── กรอง items/lots ครั้งเดียว แล้วป้อนทุกกราฟ ─────────────────────
  const fItems = useMemo(() => items.filter(i => {
    if (filterLot !== 'all' && i.lotId !== filterLot) return false;
    if (filterDrop && i.collectionId !== filterDrop) return false;
    if (filterStatus !== 'all' && i.status !== filterStatus) return false;
    if ((monthFrom || monthTo) && i.status === 'ขายแล้ว' && i.saleDate) {
      const m = i.saleDate.slice(0, 7);
      if (monthFrom && m < monthFrom) return false;
      if (monthTo && m > monthTo) return false;
    }
    return true;
  }), [items, filterLot, filterDrop, filterStatus, monthFrom, monthTo]);

  const fLots = useMemo(
    () => filterLot !== 'all' ? lots.filter(l => l.id === filterLot) : lots,
    [lots, filterLot]
  );

  const d        = useMemo(() => calcDashboard(fLots, fItems), [fLots, fItems]);
  const monthly  = useMemo(() => calcMonthlyStats(fLots, fItems), [fLots, fItems]);
  const inv      = useMemo(() => calcInventoryBreakdown(fItems), [fItems]);
  const aging    = useMemo(() => calcStockAging(fLots, fItems), [fLots, fItems]);
  const capitalTied = aging.reduce((s, a) => s + a.capitalTied, 0);

  const lotProfitData = useMemo(() => d.summaries
    .filter(s => s.itemCount > 0)
    .map(s => ({
      id: s.lot.id,
      name: s.lot.name || s.lot.orderDate,
      profit: Math.round(s.projectedProfit),
      margin: s.margin,
    }))
    .sort((a, b) => b.profit - a.profit), [d.summaries]);

  const hasData = items.length > 0;

  return (
    <div className="max-w-5xl mx-auto px-4 py-5 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">ภาพรวม</h1>
        <span className="text-sm text-slate-400">{fLots.length} lots · {fItems.length} ชิ้น</span>
      </div>

      {!hasData && (
        <div className="card p-10 text-center text-slate-400">
          <p className="text-4xl mb-3">📦</p>
          <p className="font-medium">ยังไม่มีข้อมูล</p>
          <p className="text-sm mt-1">เริ่มต้นด้วยการสร้าง Lot และเพิ่มสินค้า</p>
          <button onClick={() => navigate('lots')} className="btn-primary mt-4 text-sm">
            ไปหน้า Lots
          </button>
        </div>
      )}

      {hasData && (
        <>
          {/* ── Filter bar ─────────────────────────────────────────── */}
          <div className="card p-4 space-y-3">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <div>
                <label className="label">Lot</label>
                <select className="input" value={filterLot} onChange={e => setFilter('lot', e.target.value)}>
                  <option value="all">ทั้งหมด</option>
                  {lots.map(l => (
                    <option key={l.id} value={l.id}>{l.name || l.orderDate}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Collection</label>
                <select className="input" value={filterDrop} onChange={e => setFilter('drop', e.target.value)}>
                  <option value="">ทั้งหมด</option>
                  {collections.drops.map(dp => <option key={dp.id} value={dp.id}>#{dp.number} {dp.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">สถานะ</label>
                <select className="input" value={filterStatus} onChange={e => setFilter('status', e.target.value)}>
                  <option value="all">ทั้งหมด</option>
                  {ITEM_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="label">เดือนเริ่ม</label>
                <select className="input" value={monthFrom} onChange={e => setFilter('from', e.target.value)}>
                  <option value="">—</option>
                  {monthOptions.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label className="label">เดือนสิ้นสุด</label>
                <select className="input" value={monthTo} onChange={e => setFilter('to', e.target.value)}>
                  <option value="">—</option>
                  {monthOptions.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
            </div>
            {hasFilter && (
              <div className="flex justify-end">
                <button onClick={clearFilters} className="text-sm text-rose-500 hover:text-rose-700 font-medium">
                  ล้างฟิลเตอร์ทั้งหมด
                </button>
              </div>
            )}
          </div>

          {/* ── KPI ─────────────────────────────────────────────────── */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard label="ต้นทุนรวม" value={fmt.thb(d.totalCost)} color="slate" />
            <StatCard label="รายได้จริง" value={fmt.thb(d.actualRevenue)}
              sub={`คาดรวม ${fmt.thb(d.totalProjected)}`} color="indigo" />
            <StatCard label="กำไรคาดการณ์" value={fmt.thb(d.projectedProfit)}
              sub={`จริง ${fmt.thb(d.actualProfit)}`} color={d.projectedProfit >= 0 ? 'green' : 'red'} />
            <StatCard label="มาร์จิ้น" value={fmt.pct(d.margin)}
              sub={`เฉลี่ย ${fmt.thb(d.avgProfitPerItem)}/ชิ้น`}
              color={d.margin >= 0 ? 'green' : 'red'} />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard label="ขายแล้ว" value={d.soldCount + ' ชิ้น'}
              sub={`จาก ${d.totalItems} ชิ้น`} color="green" />
            <StatCard label="คงเหลือ" value={(d.totalItems - d.soldCount) + ' ชิ้น'}
              sub={`พร้อมขาย ${d.availableCount} · จอง ${d.reservedCount}`} color="indigo" />
            <StatCard label="sell-through" value={fmt.pct(inv.sellThrough)} color="amber" />
            <StatCard label="เงินจม (สต็อกคงเหลือ)" value={fmt.thb(capitalTied)}
              sub={`มูลค่าตั้งขาย ${fmt.thb(d.unsoldStockValue)}`} color="amber" />
          </div>

          {/* ── Charts ──────────────────────────────────────────────── */}
          <SectionCard title="ยอดขาย & กำไรรายเดือน" Icon={TrendingUp}>
            <MonthlyChart data={monthly} />
          </SectionCard>

          <div className="grid md:grid-cols-2 gap-6">
            <SectionCard title="กำไรแยกราย Lot" Icon={BarChart3}>
              <LotProfitChart data={lotProfitData} onSelect={(id) => navigate('lot-detail', id)} />
            </SectionCard>
            <SectionCard title="สัดส่วนสต็อก" Icon={PieIcon}>
              <InventoryDonut breakdown={inv} />
            </SectionCard>
          </div>

          {/* ── Stock aging ─────────────────────────────────────────── */}
          <SectionCard title="Stock Aging — Lot ที่ยังขายไม่หมด" Icon={Clock}>
            {aging.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">ขายหมดทุก Lot แล้ว 🎉</p>
            ) : (
              <div className="space-y-2">
                {aging.map(({ lot, ageDays, remainingCount, capitalTied, listingValue }) => {
                  const tone = ageDays >= 60 ? 'rose' : ageDays >= 30 ? 'amber' : 'slate';
                  const toneCls = {
                    rose:  'bg-rose-50 text-rose-600',
                    amber: 'bg-amber-50 text-amber-600',
                    slate: 'bg-slate-100 text-slate-500',
                  }[tone];
                  return (
                    <div key={lot.id} className="flex items-center gap-3 rounded-xl border border-slate-100 px-3 py-2.5 hover:bg-slate-50 transition-colors">
                      <span className={`text-xs font-semibold px-2 py-1 rounded-lg shrink-0 ${toneCls}`}>
                        {ageDays} วัน
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-slate-800 text-sm truncate">{lot.name || lot.orderDate}</span>
                          <StatusBadge status={lot.status} type="lot" />
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">
                          เหลือ {remainingCount} ชิ้น · เงินจม {fmt.thb(capitalTied)} · ตั้งขาย {fmt.thb(listingValue)}
                        </p>
                      </div>
                      <button onClick={() => navigate('lot-detail', lot.id)}
                        className="btn-secondary text-xs px-3 py-1.5 shrink-0">
                        ดู Lot
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </SectionCard>

          {/* ── Per-lot breakdown (เดิม) ────────────────────────────── */}
          <div className="card overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h2 className="font-semibold text-slate-800">สรุปแยกราย Lot</h2>
            </div>
            <div className="divide-y divide-slate-50">
              {d.summaries.map(({ lot, itemCount, soldCount, totalCost, actualRevenue, projectedProfit, margin }) => (
                <button
                  key={lot.id}
                  onClick={() => navigate('lot-detail', lot.id)}
                  className="w-full px-5 py-4 hover:bg-slate-50 transition-colors text-left"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-slate-800 text-sm">{lot.name || lot.orderDate}</span>
                        <StatusBadge status={lot.status} type="lot" />
                        {lot.notes && <span className="text-xs text-slate-400 truncate">{lot.notes}</span>}
                      </div>
                      <div className="flex gap-4 mt-1.5 text-xs text-slate-500">
                        <span>{itemCount} ชิ้น · ขายแล้ว {soldCount} · เหลือ {itemCount - soldCount}</span>
                        <span>ต้นทุน {fmt.thb(totalCost)}</span>
                        <span>รับแล้ว {fmt.thb(actualRevenue)}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={`font-semibold text-sm ${projectedProfit >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                        {projectedProfit >= 0 ? '+' : ''}{fmt.thb(projectedProfit)}
                      </p>
                      <p className="text-xs text-slate-400">{fmt.pct(margin)}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
