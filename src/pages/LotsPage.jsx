import { useState, useMemo } from 'react';
import { Plus, Pencil, Trash2, ChevronRight, ArrowUpDown } from 'lucide-react';
import Modal from '../components/Modal';
import LotForm from '../components/LotForm';
import StatusBadge from '../components/StatusBadge';
import { calcLotSummary, fmt } from '../utils/calculations';

const COLS = [
  { key: 'name',            label: 'ชื่อ Lot',     sortFn: (a, b) => (a.lot.name || '').localeCompare(b.lot.name || '') },
  { key: 'orderDate',       label: 'วันที่สั่ง',   sortFn: (a, b) => a.lot.orderDate.localeCompare(b.lot.orderDate) },
  { key: 'status',          label: 'สถานะ',         sortFn: (a, b) => a.lot.status.localeCompare(b.lot.status) },
  { key: 'itemCount',       label: 'ชิ้น',          sortFn: (a, b) => a.itemCount - b.itemCount },
  { key: 'totalCost',       label: 'ต้นทุน',        sortFn: (a, b) => a.totalCost - b.totalCost },
  { key: 'actualRevenue',   label: 'รายได้จริง',    sortFn: (a, b) => a.actualRevenue - b.actualRevenue },
  { key: 'projectedProfit', label: 'กำไร (คาด)',    sortFn: (a, b) => a.projectedProfit - b.projectedProfit },
  { key: 'actualProfit',    label: 'กำไรจริง',      sortFn: (a, b) => a.actualProfit - b.actualProfit },
  { key: 'margin',          label: 'มาร์จิ้น (คาด/จริง)', sortFn: (a, b) => a.margin - b.margin },
];

export default function LotsPage({ store, navigate }) {
  const [showForm,    setShowForm]    = useState(false);
  const [editLot,     setEditLot]     = useState(null);
  const [sortKey,     setSortKey]     = useState('orderDate');
  const [sortAsc,     setSortAsc]     = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());

  const { lots, items, settings } = store;

  // ── build rows ───────────────────────────────────────────────────
  const rows = useMemo(
    () => lots.map(lot => ({ lot, ...calcLotSummary(lot, items, lot.useEstimate) })),
    [lots, items]
  );
  const col    = COLS.find(c => c.key === sortKey);
  const sorted = col ? [...rows].sort((a, b) => sortAsc ? col.sortFn(a, b) : col.sortFn(b, a)) : rows;

  // ── selection helpers ────────────────────────────────────────────
  const allSelected = sorted.length > 0 && sorted.every(r => selectedIds.has(r.lot.id));
  const someSelected = selectedIds.size > 0;

  function toggleAll() {
    if (allSelected) setSelectedIds(new Set());
    else setSelectedIds(new Set(sorted.map(r => r.lot.id)));
  }

  function toggleRow(e, id) {
    e.stopPropagation();
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  // ── selection summary ────────────────────────────────────────────
  const selRows = sorted.filter(r => selectedIds.has(r.lot.id));
  const sel = useMemo(() => ({
    count:           selRows.length,
    itemCount:       selRows.reduce((s, r) => s + r.itemCount, 0),
    soldCount:       selRows.reduce((s, r) => s + r.soldCount, 0),
    remainingCount:  selRows.reduce((s, r) => s + r.remainingCount, 0),
    totalCost:       selRows.reduce((s, r) => s + r.totalCost, 0),
    actualRevenue:   selRows.reduce((s, r) => s + r.actualRevenue, 0),
    projectedProfit: selRows.reduce((s, r) => s + r.projectedProfit, 0),
    actualProfit:    selRows.reduce((s, r) => s + r.actualProfit, 0),
    totalProjected:  selRows.reduce((s, r) => s + r.totalProjected, 0),
    soldCost:        selRows.reduce((s, r) => s + (r.actualRevenue - r.actualProfit), 0),
  }), [selRows]);
  const selMargin = sel.totalProjected > 0 ? (sel.projectedProfit / sel.totalProjected) * 100 : 0;
  const selActualMargin = sel.actualRevenue > 0
    ? (sel.actualProfit / sel.actualRevenue) * 100
    : (sel.soldCost > 0 ? -100 : 0);

  // ── lot CRUD ─────────────────────────────────────────────────────
  function handleSave(data) {
    if (editLot) store.updateLot(editLot.id, data);
    else store.addLot(data);
    setShowForm(false); setEditLot(null);
  }
  function handleEdit(e, lot) {
    e.stopPropagation(); setEditLot(lot); setShowForm(true);
  }
  function handleDelete(e, id) {
    e.stopPropagation();
    const count = items.filter(i => i.lotId === id).length;
    if (confirm(count > 0 ? `ลบ Lot นี้จะลบสินค้า ${count} ชิ้นในนั้นด้วย ยืนยัน?` : 'ลบ Lot นี้?'))
      store.deleteLot(id);
  }
  function toggleSort(key) {
    if (sortKey === key) setSortAsc(a => !a);
    else { setSortKey(key); setSortAsc(true); }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Lots ทั้งหมด</h1>
          {lots.length > 0 && (
            <p className="text-sm text-slate-400 mt-0.5">{lots.length} lots · {items.length} ชิ้น</p>
          )}
        </div>
        <button onClick={() => { setEditLot(null); setShowForm(true); }}
          className="btn-primary flex items-center gap-1.5 text-sm">
          <Plus size={16} /> เพิ่ม Lot
        </button>
      </div>

      {/* Selection summary panel */}
      {someSelected && (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50 px-5 py-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-indigo-700">
              เลือกแล้ว {sel.count} lots
            </p>
            <button onClick={() => setSelectedIds(new Set())}
              className="text-xs text-indigo-400 hover:text-indigo-700 transition-colors">
              ล้างการเลือก
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            <div className="bg-white rounded-xl px-3 py-2.5 border border-indigo-100">
              <p className="text-xs text-slate-400">สินค้ารวม</p>
              <p className="font-semibold text-slate-800 mt-0.5">
                {sel.itemCount} ชิ้น
                <span className="text-xs text-slate-400 ml-1">
                  ({sel.soldCount} ขาย · เหลือ {sel.remainingCount})
                </span>
              </p>
            </div>
            <div className="bg-white rounded-xl px-3 py-2.5 border border-indigo-100">
              <p className="text-xs text-slate-400">ต้นทุนรวม</p>
              <p className="font-semibold text-slate-800 mt-0.5">{fmt.thb(sel.totalCost)}</p>
            </div>
            <div className="bg-white rounded-xl px-3 py-2.5 border border-indigo-100">
              <p className="text-xs text-slate-400">รายได้จริง</p>
              <p className={`font-semibold mt-0.5 ${sel.actualRevenue > 0 ? 'text-slate-800' : 'text-slate-300'}`}>
                {sel.actualRevenue > 0 ? fmt.thb(sel.actualRevenue) : '—'}
              </p>
            </div>
            <div className="bg-white rounded-xl px-3 py-2.5 border border-indigo-100">
              <p className="text-xs text-slate-400">กำไร (คาด)</p>
              <p className={`font-semibold mt-0.5 ${sel.projectedProfit >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                {sel.projectedProfit >= 0 ? '+' : ''}{fmt.thb(sel.projectedProfit)}
              </p>
            </div>
            <div className="bg-white rounded-xl px-3 py-2.5 border border-indigo-100">
              <p className="text-xs text-slate-400">กำไรจริง</p>
              <p className={`font-semibold mt-0.5 ${sel.actualProfit >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                {sel.actualProfit >= 0 ? '+' : ''}{fmt.thb(sel.actualProfit)}
              </p>
            </div>
            <div className="bg-white rounded-xl px-3 py-2.5 border border-indigo-100">
              <p className="text-xs text-slate-400">มาร์จิ้น (คาด/จริง)</p>
              <p className={`font-semibold mt-0.5 ${selMargin >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                {fmt.pct(selMargin)}
              </p>
              {sel.soldCount > 0 && (
                <p className={`text-xs ${selActualMargin >= 0 ? 'text-emerald-500' : 'text-rose-400'}`}>
                  จริง {fmt.pct(selActualMargin)}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Empty state */}
      {sorted.length === 0 && (
        <div className="card p-10 text-center text-slate-400">
          <p className="text-4xl mb-3">📋</p>
          <p className="font-medium">ยังไม่มี Lot</p>
          <p className="text-sm mt-1">กดปุ่ม "เพิ่ม Lot" เพื่อบันทึกการ order ใหม่</p>
        </div>
      )}

      {/* Table */}
      {sorted.length > 0 && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  {/* Checkbox */}
                  <th className="pl-4 pr-2 py-3 w-8">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleAll}
                      className="w-4 h-4 rounded accent-indigo-600 cursor-pointer"
                    />
                  </th>
                  {COLS.map(c => (
                    <th key={c.key}
                      onClick={() => toggleSort(c.key)}
                      className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap cursor-pointer hover:text-indigo-600 select-none"
                    >
                      <span className="flex items-center gap-1">
                        {c.label}
                        <ArrowUpDown size={11} className={sortKey === c.key ? 'text-indigo-500' : 'text-slate-300'} />
                      </span>
                    </th>
                  ))}
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">
                    จัดการ
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-50">
                {sorted.map(({ lot, itemCount, soldCount, totalCost, actualRevenue, projectedProfit, actualProfit, margin, actualMargin }) => {
                  const isSelected = selectedIds.has(lot.id);
                  return (
                    <tr
                      key={lot.id}
                      onClick={() => navigate('lot-detail', lot.id)}
                      onAuxClick={e => { if (e.button === 1) window.open(`/lots/${lot.id}`, '_blank'); }}
                      className={`cursor-pointer transition-colors group
                        ${isSelected ? 'bg-indigo-50/70 hover:bg-indigo-50' : 'hover:bg-indigo-50/40'}`}
                    >
                      {/* Checkbox */}
                      <td className="pl-4 pr-2 py-3" onClick={e => toggleRow(e, lot.id)}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}}
                          className="w-4 h-4 rounded accent-indigo-600 cursor-pointer"
                        />
                      </td>

                      {/* ชื่อ */}
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div>
                            <a
                              href={`/lots/${lot.id}`}
                              onClick={e => { e.preventDefault(); navigate('lot-detail', lot.id); }}
                              className={`font-semibold transition-colors ${isSelected ? 'text-indigo-700' : 'text-slate-800 group-hover:text-indigo-700'}`}
                            >
                              {lot.name || <span className="text-slate-400 font-normal italic">ไม่มีชื่อ</span>}
                            </a>
                            {lot.notes && (
                              <p className="text-xs text-slate-400 truncate max-w-[180px]">{lot.notes}</p>
                            )}
                          </div>
                          {lot.useEstimate && !lot.thaiShippingTHB && (
                            <span className="text-[10px] bg-violet-100 text-violet-600 px-1.5 py-0.5 rounded-full shrink-0">ประมาณการ</span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap text-slate-600">{lot.orderDate}</td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <StatusBadge status={lot.status} type="lot" />
                          {itemCount > 0 && soldCount === itemCount && (
                            <span className="text-[10px] font-semibold bg-emerald-500 text-white px-2 py-0.5 rounded-full">ขายหมดแล้ว ✓</span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="font-medium text-slate-700">{itemCount}</span>
                        {soldCount > 0 && <span className="text-xs text-emerald-500 ml-1">({soldCount} ขาย)</span>}
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap text-slate-600">{fmt.thb(totalCost)}</td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={actualRevenue > 0 ? 'text-slate-700 font-medium' : 'text-slate-300'}>
                          {actualRevenue > 0 ? fmt.thb(actualRevenue) : '—'}
                        </span>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`font-semibold ${projectedProfit >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                          {projectedProfit >= 0 ? '+' : ''}{fmt.thb(projectedProfit)}
                        </span>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`font-semibold ${actualProfit >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                          {actualProfit >= 0 ? '+' : ''}{fmt.thb(actualProfit)}
                        </span>
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className={`font-medium ${margin >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
                          {fmt.pct(margin)}
                        </span>
                        {soldCount > 0 && (
                          <span className={`block text-xs ${actualMargin >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                            จริง {fmt.pct(actualMargin)}
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={e => handleEdit(e, lot)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors" title="แก้ไข">
                            <Pencil size={14} />
                          </button>
                          <button onClick={e => handleDelete(e, lot.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors" title="ลบ">
                            <Trash2 size={14} />
                          </button>
                          <ChevronRight size={14} className="text-slate-300 ml-1" />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>

              {/* All-rows footer */}
              {sorted.length > 1 && (
                <tfoot>
                  <tr className="border-t-2 border-slate-200 bg-slate-50">
                    <td />
                    <td colSpan={3} className="px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                      รวมทั้งหมด {sorted.length} lots
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-slate-700 whitespace-nowrap">
                      {sorted.reduce((s, r) => s + r.itemCount, 0)} ชิ้น
                      <span className="text-xs font-normal text-slate-400 ml-1">
                        (เหลือ {sorted.reduce((s, r) => s + r.remainingCount, 0)})
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-slate-700">
                      {fmt.thb(sorted.reduce((s, r) => s + r.totalCost, 0))}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-slate-700">
                      {fmt.thb(sorted.reduce((s, r) => s + r.actualRevenue, 0))}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-emerald-600">
                      {(() => { const p = sorted.reduce((s, r) => s + r.projectedProfit, 0); return `${p >= 0 ? '+' : ''}${fmt.thb(p)}`; })()}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold text-emerald-600">
                      {(() => { const p = sorted.reduce((s, r) => s + r.actualProfit, 0); return `${p >= 0 ? '+' : ''}${fmt.thb(p)}`; })()}
                    </td>
                    <td colSpan={2} />
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {showForm && (
        <Modal title={editLot ? 'แก้ไข Lot' : 'สร้าง Lot ใหม่'}
          onClose={() => { setShowForm(false); setEditLot(null); }} size="md">
          <LotForm lot={editLot} defaultSettings={settings}
            onSave={handleSave} onClose={() => { setShowForm(false); setEditLot(null); }} />
        </Modal>
      )}
    </div>
  );
}
