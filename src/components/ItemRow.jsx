import { Edit2, Trash2, RotateCcw, ExternalLink } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { calcItemCost, calcItemProfit, fmt } from '../utils/calculations';

function fmtDate(d) {
  if (!d) return '—';
  const dt = new Date(d);
  if (isNaN(dt)) return '—';
  return dt.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: '2-digit' });
}

export default function ItemRow({ item, lot, allLotItems, useEstimate, onEdit, onDelete, onUnmarkSold, onViewLot, selectable, selected, onSelect }) {
  const cost = calcItemCost(item, lot, allLotItems, useEstimate);
  const profit = calcItemProfit(item, lot, allLotItems, useEstimate);
  const isSold = item.status === 'ขายแล้ว';
  const revenue = isSold ? item.actualSalePriceTHB : item.listingPriceTHB;
  const isProfit = profit >= 0;

  return (
    <div
      className={`card flex items-center gap-3 px-3 py-2.5 transition-shadow
        ${selectable ? 'cursor-pointer' : 'hover:shadow-md'}
        ${selected ? 'ring-2 ring-indigo-500 shadow-md' : ''}`}
      onClick={selectable ? onSelect : undefined}
    >
      {selectable && (
        <div className={`shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors
          ${selected ? 'bg-indigo-500 border-indigo-500' : 'bg-white border-slate-300'}`}>
          {selected && (
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M2 5l2.5 2.5L8 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
      )}

      {/* Thumbnail */}
      <div className="shrink-0 w-12 h-12 rounded-lg bg-slate-100 overflow-hidden">
        {item.images?.[0] ? (
          <img src={item.images[0]} alt={item.modelName} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-300">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
              <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          </div>
        )}
      </div>

      {/* Name + meta */}
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-slate-800 text-sm leading-tight truncate">{item.modelName}</p>
        <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-500">
          <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">{item.size}</span>
          <span className="truncate">{item.condition}</span>
          {onViewLot && lot && (
            <button onClick={(e) => { e.stopPropagation(); onViewLot(lot.id); }}
              className="hidden sm:flex items-center gap-0.5 text-indigo-500 hover:text-indigo-700 truncate">
              <ExternalLink size={10} /> {item.collectionName}
            </button>
          )}
        </div>
      </div>

      {/* Sale date */}
      <div className="hidden sm:block shrink-0 w-24 text-right">
        <p className="text-[11px] text-slate-400">{isSold ? 'วันที่ขาย' : 'สถานะ'}</p>
        {isSold
          ? <p className="text-xs font-medium text-slate-600">{fmtDate(item.saleDate)}</p>
          : <StatusBadge status={item.status} type="item" />}
      </div>

      {/* Cost / revenue */}
      <div className="hidden md:block shrink-0 w-20 text-right">
        <p className="text-[11px] text-slate-400">ต้นทุน</p>
        <p className="text-xs font-medium text-slate-700">{fmt.thb(cost)}</p>
      </div>
      <div className="shrink-0 w-20 text-right">
        <p className="text-[11px] text-slate-400">{isSold ? 'ขายได้' : 'ตั้งขาย'}</p>
        <p className="text-xs font-medium text-slate-700">{fmt.thb(revenue)}</p>
      </div>

      {/* Profit */}
      <div className="shrink-0 w-24 text-right">
        <p className={`font-semibold text-sm ${isProfit ? 'text-emerald-600' : 'text-rose-500'}`}>
          {isProfit ? '+' : ''}{fmt.thb(profit)}
        </p>
        <p className="text-[11px] text-slate-400">{fmt.pct(revenue > 0 ? (profit / revenue) * 100 : 0)}</p>
      </div>

      {/* Actions */}
      {!selectable && (
        <div className="shrink-0 flex items-center gap-0.5">
          {isSold && (
            <button onClick={() => onUnmarkSold(item.id)}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors" title="ยกเลิกการขาย">
              <RotateCcw size={14} />
            </button>
          )}
          <button onClick={() => onEdit(item)}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
            <Edit2 size={14} />
          </button>
          <button onClick={() => onDelete(item.id)}
            className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-500 transition-colors">
            <Trash2 size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
