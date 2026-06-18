import { useState } from 'react';
import { X, FolderOpen, CheckCircle2 } from 'lucide-react';
import { ITEM_STATUSES } from './StatusBadge';
import ImageInput from './ImageInput';
import CatalogPicker from './CatalogPicker';
import Modal from './Modal';
import collections from '../data/uvuCollections.json';

const EMPTY = {
  collectionId: '', collectionName: '', dropNumber: null, modelName: '',
  condition: 'มือ 1', size: 'M', purchasePriceGBP: '',
  listingPriceTHB: '', status: 'พร้อมขาย', actualSalePriceTHB: '',
  saleDate: '', notes: '', images: [],
};

export default function ItemForm({ item, lotId, lots, catalogItems = [], onSave, onClose }) {
  const [form, setForm] = useState(() => item
    ? { ...item, purchasePriceGBP: item.purchasePriceGBP ?? '', listingPriceTHB: item.listingPriceTHB ?? '', actualSalePriceTHB: item.actualSalePriceTHB ?? '', saleDate: item.saleDate ?? '' }
    : { ...EMPTY, lotId: lotId || '' }
  );
  const [qty, setQty] = useState(1);
  const [showPicker, setShowPicker] = useState(false);
  const [appliedFromCatalog, setAppliedFromCatalog] = useState(null);
  const [showModelSuggestions, setShowModelSuggestions] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const selectedDrop = collections.drops.find(d => d.id === form.collectionId);

  function handleDropChange(dropId) {
    const drop = collections.drops.find(d => d.id === dropId);
    setForm(f => ({ ...f, collectionId: dropId, collectionName: drop?.name || '', dropNumber: drop?.number || null, modelName: '' }));
    setAppliedFromCatalog(null);
  }

  function handleCatalogSelect(catalogItem) {
    setForm(f => ({
      ...f,
      collectionId: catalogItem.collectionId,
      collectionName: catalogItem.collectionName,
      dropNumber: catalogItem.dropNumber,
      modelName: catalogItem.modelName,
      images: catalogItem.images || [],
    }));
    setAppliedFromCatalog(catalogItem.modelName);
    setShowPicker(false);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const data = {
      ...form,
      lotId: form.lotId || lotId,
      purchasePriceGBP: Number(form.purchasePriceGBP) || 0,
      listingPriceTHB: Number(form.listingPriceTHB) || 0,
      actualSalePriceTHB: form.actualSalePriceTHB !== '' ? Number(form.actualSalePriceTHB) : null,
      saleDate: form.saleDate || null,
    };
    onSave(data, item ? 1 : qty);
  }

  const isEdit = !!item;

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Catalog picker button */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPicker(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-sm font-medium hover:bg-indigo-100 transition-colors w-full"
          >
            <FolderOpen size={16} />
            เลือกจากคลังต้นแบบ
            {catalogItems.length > 0 && (
              <span className="ml-auto text-xs text-indigo-400">{catalogItems.length} รายการ</span>
            )}
          </button>
        </div>

        {appliedFromCatalog && (
          <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 text-sm text-emerald-700">
            <CheckCircle2 size={15} />
            <span>ดึงข้อมูลจากคลัง: <strong>{appliedFromCatalog}</strong></span>
            <button type="button" onClick={() => setAppliedFromCatalog(null)} className="ml-auto text-emerald-400 hover:text-emerald-600">
              <X size={14} />
            </button>
          </div>
        )}

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-100" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-white px-2 text-xs text-slate-400">หรือกรอกเอง</span>
          </div>
        </div>

        {/* Lot selector (when not pre-assigned) */}
        {!lotId && lots && (
          <div>
            <label className="label">Lot *</label>
            <select className="input" value={form.lotId} onChange={e => set('lotId', e.target.value)} required>
              <option value="">-- เลือก Lot --</option>
              {lots.map(l => (
                <option key={l.id} value={l.id}>
                  {l.orderDate} · {l.status}{l.notes ? ` · ${l.notes.slice(0, 20)}` : ''}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Collection */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Collection / Drop *</label>
            <select className="input" value={form.collectionId} onChange={e => handleDropChange(e.target.value)} required>
              <option value="">-- เลือก Drop --</option>
              {collections.drops.map(d => (
                <option key={d.id} value={d.id}>#{d.number} {d.name}</option>
              ))}
            </select>
          </div>
          <div className="relative">
            <label className="label">รุ่น/โมเดล *</label>
            <input
              className="input disabled:bg-slate-50 disabled:text-slate-400"
              placeholder={form.collectionId ? 'พิมพ์หรือเลือกรุ่น...' : 'เลือก Drop ก่อน'}
              disabled={!form.collectionId}
              value={form.modelName}
              onChange={e => { set('modelName', e.target.value); setShowModelSuggestions(true); }}
              onFocus={() => setShowModelSuggestions(true)}
              onBlur={() => setTimeout(() => setShowModelSuggestions(false), 150)}
              required
              autoComplete="off"
            />
            {showModelSuggestions && selectedDrop?.models?.length > 0 && (
              <div className="absolute z-10 w-full bg-white border border-slate-200 rounded-xl shadow-lg mt-1 overflow-hidden">
                {selectedDrop.models
                  .filter(m => m.toLowerCase().includes(form.modelName.toLowerCase()))
                  .map(m => (
                    <button
                      key={m}
                      type="button"
                      className="w-full text-left px-3 py-2.5 text-sm hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                      onClick={() => { set('modelName', m); setShowModelSuggestions(false); }}
                    >
                      {m}
                    </button>
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* Condition, Size */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">สภาพ</label>
            <select className="input" value={form.condition} onChange={e => set('condition', e.target.value)}>
              {collections.conditions.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="label">ไซส์</label>
            <select className="input" value={form.size} onChange={e => set('size', e.target.value)}>
              {collections.sizes.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        {/* Prices */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">ราคาซื้อ (GBP) *</label>
            <input type="number" className="input" step="0.01" placeholder="0.00"
              value={form.purchasePriceGBP} onChange={e => set('purchasePriceGBP', e.target.value)} required />
          </div>
          <div>
            <label className="label">ราคาตั้งขาย (THB)</label>
            <input type="number" className="input" placeholder="0"
              value={form.listingPriceTHB} onChange={e => set('listingPriceTHB', e.target.value)} />
          </div>
        </div>

        {/* Status */}
        <div>
          <label className="label">สถานะ</label>
          <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
            {ITEM_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        {/* Sale info */}
        {form.status === 'ขายแล้ว' && (
          <div className="grid grid-cols-2 gap-3 bg-emerald-50 rounded-xl p-3 border border-emerald-100">
            <div>
              <label className="label">ราคาขายจริง (THB)</label>
              <input type="number" className="input" placeholder="0"
                value={form.actualSalePriceTHB} onChange={e => set('actualSalePriceTHB', e.target.value)} />
            </div>
            <div>
              <label className="label">วันที่ขาย</label>
              <input type="date" className="input" value={form.saleDate} onChange={e => set('saleDate', e.target.value)} />
            </div>
          </div>
        )}

        {/* Images */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="label mb-0">รูปภาพ</label>
            {appliedFromCatalog && form.images?.length > 0 && (
              <span className="text-xs text-emerald-600 flex items-center gap-1">
                <CheckCircle2 size={11} /> จากคลัง {form.images.length} รูป
              </span>
            )}
          </div>
          <ImageInput
            images={form.images || []}
            onChange={imgs => { set('images', imgs); if (!imgs.length) setAppliedFromCatalog(null); }}
          />
        </div>

        {/* Notes */}
        <div>
          <label className="label">หมายเหตุ</label>
          <textarea className="input min-h-[64px] resize-none" placeholder="บันทึกเพิ่มเติม..."
            value={form.notes} onChange={e => set('notes', e.target.value)} />
        </div>

        {/* Quantity (add mode only) */}
        {!isEdit && (
          <div className="bg-indigo-50 rounded-xl p-3 border border-indigo-100">
            <label className="label text-indigo-700">จำนวน (สำเนาสินค้าชิ้นเดียวกัน)</label>
            <div className="flex items-center gap-3 mt-1">
              <button type="button" onClick={() => setQty(q => Math.max(1, q - 1))}
                className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-bold hover:bg-slate-50">-</button>
              <span className="w-8 text-center font-semibold text-lg">{qty}</span>
              <button type="button" onClick={() => setQty(q => q + 1)}
                className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center font-bold hover:bg-slate-50">+</button>
              <span className="text-sm text-indigo-600">{qty > 1 ? `เพิ่ม ${qty} ชิ้นพร้อมกัน` : 'เพิ่ม 1 ชิ้น'}</span>
            </div>
          </div>
        )}

        <div className="flex gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">ยกเลิก</button>
          <button type="submit" className="btn-primary flex-1">
            {isEdit ? 'บันทึกการแก้ไข' : qty > 1 ? `เพิ่ม ${qty} ชิ้น` : 'เพิ่มสินค้า'}
          </button>
        </div>
      </form>

      {/* Catalog Picker Modal */}
      {showPicker && (
        <Modal title="เลือกจากคลังต้นแบบ" onClose={() => setShowPicker(false)} size="lg">
          <div style={{ minHeight: '60vh' }}>
            <CatalogPicker
              catalogItems={catalogItems}
              onSelect={handleCatalogSelect}
              onClose={() => setShowPicker(false)}
            />
          </div>
        </Modal>
      )}
    </>
  );
}
