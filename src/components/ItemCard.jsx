import { useState } from 'react';
import { Edit2, Trash2, CheckCircle, RotateCcw, ExternalLink } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { calcItemCost, calcItemProfit, fmt } from '../utils/calculations';

function SellModal({ item, onConfirm, onClose }) {
  const [price, setPrice] = useState(item.listingPriceTHB || '');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center px-4" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl p-5 w-full max-w-xs shadow-2xl z-10">
        <h3 className="font-semibold text-slate-800 mb-4">บันทึกการขาย</h3>
        <div className="space-y-3">
          <div>
            <label className="label">ราคาขายจริง (THB)</label>
            <input type="number" className="input" value={price} onChange={e => setPrice(e.target.value)} placeholder="0" autoFocus />
          </div>
          <div>
            <label className="label">วันที่ขาย</label>
            <input type="date" className="input" value={date} onChange={e => setDate(e.target.value)} />
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <button onClick={onClose} className="btn-secondary flex-1 text-sm">ยกเลิก</button>
          <button
            onClick={() => { if (price) onConfirm(Number(price), date); }}
            disabled={!price}
            className="btn-primary flex-1 text-sm"
          >ยืนยัน</button>
        </div>
      </div>
    </div>
  );
}

export default function ItemCard({ item, lot, allLotItems, useEstimate, onEdit, onDelete, onMarkSold, onUnmarkSold, onViewLot, selectable, selected, onSelect }) {
  const [showSellModal, setShowSellModal] = useState(false);

  const cost = calcItemCost(item, lot, allLotItems, useEstimate);
  const profit = calcItemProfit(item, lot, allLotItems, useEstimate);
  const revenue = item.status === 'ขายแล้ว' ? item.actualSalePriceTHB : item.listingPriceTHB;
  const isProfit = profit >= 0;

  return (
    <>
      <div
        className={`card overflow-hidden flex flex-col transition-shadow
          ${selectable ? 'cursor-pointer' : 'hover:shadow-md'}
          ${selected ? 'ring-2 ring-indigo-500 shadow-md' : ''}`}
        onClick={selectable ? onSelect : undefined}
      >
        {/* Image */}
        <div className="aspect-square bg-slate-100 relative overflow-hidden">
          {item.images?.[0] ? (
            <img src={item.images[0]} alt={item.modelName} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-300">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" />
                <polyline points="21 15 16 10 5 21" />
              </svg>
            </div>
          )}
          <div className="absolute top-2 left-2">
            <StatusBadge status={item.status} type="item" />
          </div>
          {item.images?.length > 1 && (
            <span className="absolute top-2 right-2 bg-black/50 text-white text-xs px-1.5 py-0.5 rounded-full">
              +{item.images.length - 1}
            </span>
          )}
          {/* Select checkbox overlay */}
          {selectable && (
            <div className={`absolute inset-0 transition-colors ${selected ? 'bg-indigo-500/20' : 'hover:bg-black/10'}`}>
              <div className={`absolute top-2 right-2 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors
                ${selected ? 'bg-indigo-500 border-indigo-500' : 'bg-white/80 border-slate-400'}`}>
                {selected && (
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M2 5l2.5 2.5L8 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-3 flex flex-col gap-2 flex-1">
          <div>
            <p className="font-semibold text-slate-800 text-sm leading-tight line-clamp-2">{item.modelName}</p>
            {onViewLot && lot && (
              <button onClick={() => onViewLot(lot.id)}
                className="flex items-center gap-1 text-xs text-indigo-500 hover:text-indigo-700 mt-0.5">
                <ExternalLink size={10} />
                {lot.name || `Lot ${lot.orderDate?.slice(0, 7)}`} · {item.collectionName}
              </button>
            )}
          </div>

          <div className="flex gap-1.5 flex-wrap">
            <span className="bg-slate-100 text-slate-600 text-xs px-2 py-0.5 rounded-full">{item.size}</span>
            <span className="bg-slate-100 text-slate-600 text-xs px-2 py-0.5 rounded-full">{item.condition}</span>
          </div>

          <div className="grid grid-cols-2 gap-x-2 text-xs mt-auto">
            <div>
              <p className="text-slate-400">ต้นทุน</p>
              <p className="font-medium text-slate-700">{fmt.thb(cost)}</p>
            </div>
            <div>
              <p className="text-slate-400">{item.status === 'ขายแล้ว' ? 'ขายได้' : 'ตั้งขาย'}</p>
              <p className="font-medium text-slate-700">{fmt.thb(revenue)}</p>
            </div>
            <div className="col-span-2 mt-1 pt-1 border-t border-slate-100">
              <span className={`font-semibold text-sm ${isProfit ? 'text-emerald-600' : 'text-rose-500'}`}>
                {isProfit ? '+' : ''}{fmt.thb(profit)}
              </span>
              <span className="text-slate-400 text-xs ml-1">
                ({fmt.pct(revenue > 0 ? (profit / revenue) * 100 : 0)})
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-1.5 pt-1">
            {item.status !== 'ขายแล้ว' ? (
              <button
                onClick={() => setShowSellModal(true)}
                className="flex-1 flex items-center justify-center gap-1 bg-emerald-50 text-emerald-700 text-xs font-medium py-1.5 rounded-lg hover:bg-emerald-100 transition-colors"
              >
                <CheckCircle size={13} /> ขายแล้ว
              </button>
            ) : (
              <button
                onClick={() => onUnmarkSold(item.id)}
                className="flex-1 flex items-center justify-center gap-1 bg-slate-50 text-slate-500 text-xs font-medium py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
              >
                <RotateCcw size={13} /> ยกเลิก
              </button>
            )}
            <button onClick={() => onEdit(item)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
              <Edit2 size={14} />
            </button>
            <button onClick={() => onDelete(item.id)} className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-500 transition-colors">
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>

      {showSellModal && (
        <SellModal
          item={item}
          onConfirm={(price, date) => { onMarkSold(item.id, price, date); setShowSellModal(false); }}
          onClose={() => setShowSellModal(false)}
        />
      )}
    </>
  );
}
