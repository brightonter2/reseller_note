import { useState } from 'react';
import { Plus, ArrowLeft, Edit2, ToggleLeft, ToggleRight, Info } from 'lucide-react';
import Modal from '../components/Modal';
import LotForm from '../components/LotForm';
import ItemForm from '../components/ItemForm';
import ItemCard from '../components/ItemCard';
import StatusBadge, { ITEM_STATUSES } from '../components/StatusBadge';
import { calcLotSummary, calcItemCost, fmt } from '../utils/calculations';
const ITEM_STATUS_FILTERS = ['ทั้งหมด', ...ITEM_STATUSES];

export default function LotDetailPage({ store, lotId, navigate }) {
  const [showLotForm, setShowLotForm] = useState(false);
  const [showItemForm, setShowItemForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [statusFilter, setStatusFilter] = useState('ทั้งหมด');

  const { lots, items, settings, catalogItems = [] } = store;
  const lot = lots.find(l => l.id === lotId);

  if (!lot) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10 text-center text-slate-400">
        <p>ไม่พบ Lot นี้</p>
        <button onClick={() => navigate('lots')} className="btn-secondary mt-4">กลับ</button>
      </div>
    );
  }

  const lotItems = items.filter(i => i.lotId === lotId);
  const useEstimate = lot.useEstimate && !lot.thaiShippingTHB;
  const summary = calcLotSummary(lot, items, useEstimate);

  const filtered = statusFilter === 'ทั้งหมด'
    ? lotItems
    : lotItems.filter(i => i.status === statusFilter);

  function handleSaveLot(data) {
    store.updateLot(lot.id, data);
    setShowLotForm(false);
  }

  function handleSaveItem(data, qty) {
    if (editItem) {
      store.updateItem(editItem.id, data);
    } else {
      if (qty > 1) {
        store.addItems(Array.from({ length: qty }, () => ({ ...data, lotId })));
      } else {
        store.addItem({ ...data, lotId });
      }
    }
    setShowItemForm(false);
    setEditItem(null);
  }

  const hasThaiShipping = !!lot.thaiShippingTHB;
  const canToggleEstimate = !hasThaiShipping && lot.estimatedThaiShippingTHB;

  return (
    <div className="max-w-4xl mx-auto px-4 py-5 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button onClick={() => navigate('lots')} className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors">
          <ArrowLeft size={18} />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl font-bold text-slate-800">
              {lot.name || `Lot ${lot.orderDate}`}
            </h1>
            <StatusBadge status={lot.status} type="lot" />
            {summary.itemCount > 0 && summary.soldCount === summary.itemCount && (
              <span className="text-[10px] font-semibold bg-emerald-500 text-white px-2 py-0.5 rounded-full">
                ขายหมดแล้ว ✓
              </span>
            )}
          </div>
          <p className="text-sm text-slate-400 mt-0.5">
            {lot.orderDate}{lot.name ? ` · Lot ${lot.orderDate}` : ''}
            {lot.notes ? ` · ${lot.notes}` : ''}
          </p>
        </div>
        <button onClick={() => setShowLotForm(true)} className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 transition-colors">
          <Edit2 size={16} />
        </button>
      </div>

      {/* Lot info cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="stat-card">
          <p className="text-xs text-slate-400">เรท GBP→THB</p>
          <p className="font-bold text-slate-800">{lot.exchangeRate}</p>
          <p className="text-xs text-slate-400">+ ค่าธรรมเนียม {lot.cardFeePercent}%</p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-slate-400">ค่าส่ง UK</p>
          <p className="font-bold text-slate-800">{fmt.gbp(lot.ukShippingGBP)}</p>
          <p className="text-xs text-slate-400">{fmt.thb(lot.ukShippingGBP * lot.exchangeRate * (1 + lot.cardFeePercent / 100))}</p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-slate-400">ค่าส่งกลับไทย</p>
          {hasThaiShipping ? (
            <p className="font-bold text-emerald-700">{fmt.thb(lot.thaiShippingTHB)}</p>
          ) : (
            <p className="font-bold text-amber-600">
              {lot.estimatedThaiShippingTHB ? `ประมาณ ${fmt.thb(lot.estimatedThaiShippingTHB)}` : 'ยังไม่ระบุ'}
            </p>
          )}
          {!hasThaiShipping && <p className="text-xs text-slate-400">กรอกเมื่อของถึงไทย</p>}
        </div>
        <div className="stat-card">
          <p className="text-xs text-slate-400">น้ำหนัก</p>
          <p className="font-bold text-slate-800">{lot.weight || '—'} kg</p>
        </div>
      </div>

      {/* Cost mode toggle */}
      {canToggleEstimate && (
        <div className="card px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-start gap-2">
            <Info size={15} className="text-violet-500 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-slate-700">โหมดคำนวณต้นทุน</p>
              <p className="text-xs text-slate-400 mt-0.5">
                {useEstimate ? `ประมาณการ (รวมค่าส่งกลับ ${fmt.thb(lot.estimatedThaiShippingTHB)})` : 'ต้นทุนจริงปัจจุบัน (ยังไม่รวมค่าส่งกลับ)'}
              </p>
            </div>
          </div>
          <button
            onClick={() => store.toggleLotEstimate(lot.id)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-colors shrink-0
              bg-violet-50 text-violet-700 hover:bg-violet-100"
          >
            {useEstimate ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
            {useEstimate ? 'ประมาณการ' : 'ต้นทุนจริง'}
          </button>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="stat-card">
          <p className="text-xs text-slate-400">ต้นทุนรวม</p>
          <p className="font-bold text-slate-800">{fmt.thb(summary.totalCost)}</p>
          <p className="text-xs text-slate-400">{summary.itemCount} ชิ้น</p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-slate-400">รายได้จริง</p>
          <p className="font-bold text-emerald-700">{fmt.thb(summary.actualRevenue)}</p>
          <p className="text-xs text-slate-400">{summary.soldCount} ชิ้น</p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-slate-400">กำไรคาดการณ์รวม</p>
          <p className={`font-bold ${summary.projectedProfit >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
            {summary.projectedProfit >= 0 ? '+' : ''}{fmt.thb(summary.projectedProfit)}
          </p>
          <p className="text-xs text-slate-400">จริง {fmt.thb(summary.actualProfit)}</p>
        </div>
        <div className="stat-card">
          <p className="text-xs text-slate-400">มาร์จิ้น</p>
          <p className={`font-bold ${summary.margin >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
            {fmt.pct(summary.margin)}
          </p>
          <p className="text-xs text-slate-400">คงเหลือ {summary.unsoldCount + summary.reservedCount} ชิ้น</p>
        </div>
      </div>

      {/* Items section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-slate-800">สินค้าใน Lot นี้</h2>
          <button onClick={() => { setEditItem(null); setShowItemForm(true); }}
            className="btn-primary flex items-center gap-1.5 text-sm">
            <Plus size={15} /> เพิ่มสินค้า
          </button>
        </div>

        {/* Filter */}
        <div className="flex gap-1.5 overflow-x-auto scrollbar-hide mb-4">
          {ITEM_STATUS_FILTERS.map(f => (
            <button key={f} onClick={() => setStatusFilter(f)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-sm font-medium transition-colors
                ${statusFilter === f ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}>
              {f}
              {f !== 'ทั้งหมด' && (
                <span className="ml-1 text-xs opacity-70">
                  {lotItems.filter(i => i.status === f).length}
                </span>
              )}
            </button>
          ))}
        </div>

        {lotItems.length === 0 ? (
          <div className="card p-10 text-center text-slate-400">
            <p className="text-3xl mb-2">👕</p>
            <p className="font-medium">ยังไม่มีสินค้า</p>
            <p className="text-sm mt-1">กดปุ่ม "เพิ่มสินค้า" เพื่อเริ่มต้น</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="card p-8 text-center text-slate-400">
            <p className="text-sm">ไม่มีสินค้าสถานะ "{statusFilter}"</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {filtered.map(item => (
              <ItemCard
                key={item.id}
                item={item}
                lot={lot}
                allLotItems={lotItems}
                useEstimate={useEstimate}
                onEdit={(i) => { setEditItem(i); setShowItemForm(true); }}
                onDelete={(id) => { if (confirm('ลบสินค้านี้?')) store.deleteItem(id); }}
                onMarkSold={store.markSold}
                onUnmarkSold={store.unmarkSold}
              />
            ))}
          </div>
        )}
      </div>

      {/* Lot form modal */}
      {showLotForm && (
        <Modal title="แก้ไข Lot" onClose={() => setShowLotForm(false)}>
          <LotForm lot={lot} defaultSettings={settings} onSave={handleSaveLot} onClose={() => setShowLotForm(false)} />
        </Modal>
      )}

      {/* Item form modal */}
      {showItemForm && (
        <Modal title={editItem ? 'แก้ไขสินค้า' : 'เพิ่มสินค้าใหม่'} onClose={() => { setShowItemForm(false); setEditItem(null); }} size="lg">
          <ItemForm
            item={editItem}
            lotId={lotId}
            lots={lots}
            catalogItems={catalogItems}
            onSave={handleSaveItem}
            onClose={() => { setShowItemForm(false); setEditItem(null); }}
          />
        </Modal>
      )}
    </div>
  );
}
