import { useState } from 'react';
import { LOT_STATUSES } from './StatusBadge';

const EMPTY = {
  name: '',
  orderDate: new Date().toISOString().slice(0, 10),
  exchangeRate: '',
  cardFeePercent: '',
  ukShippingGBP: '',
  thaiShippingTHB: '',
  estimatedThaiShippingTHB: '',
  weight: '',
  status: 'สั่งแล้ว',
  notes: '',
};

export default function LotForm({ lot, defaultSettings, onSave, onClose }) {
  const [form, setForm] = useState(() => lot
    ? {
        ...lot,
        name: lot.name ?? '',
        exchangeRate: lot.exchangeRate ?? '',
        cardFeePercent: lot.cardFeePercent ?? '',
        ukShippingGBP: lot.ukShippingGBP ?? '',
        thaiShippingTHB: lot.thaiShippingTHB ?? '',
        estimatedThaiShippingTHB: lot.estimatedThaiShippingTHB ?? '',
        weight: lot.weight ?? '',
      }
    : {
        ...EMPTY,
        exchangeRate: defaultSettings?.defaultExchangeRate ?? 44.5,
        cardFeePercent: defaultSettings?.defaultCardFeePercent ?? 1.5,
      }
  );

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const numField = (k, v) => set(k, v === '' ? '' : Number(v));

  // Evaluate simple "a + b + c" expressions safely
  function evalExpr(str) {
    if (str === '' || str == null) return null;
    const parts = String(str).split('+').map(s => parseFloat(s.trim()));
    if (parts.some(isNaN)) return null;
    return parseFloat(parts.reduce((a, b) => a + b, 0).toFixed(4));
  }

  const ukShippingExpr = String(form.ukShippingGBP ?? '');
  const ukShippingParts = ukShippingExpr.includes('+') ? ukShippingExpr.split('+').map(s => s.trim()) : null;
  const ukShippingComputed = evalExpr(ukShippingExpr);

  function handleSubmit(e) {
    e.preventDefault();
    onSave({
      ...form,
      exchangeRate: Number(form.exchangeRate) || 0,
      cardFeePercent: Number(form.cardFeePercent) || 0,
      ukShippingGBP: evalExpr(form.ukShippingGBP) ?? 0,
      thaiShippingTHB: form.thaiShippingTHB !== '' ? Number(form.thaiShippingTHB) : null,
      estimatedThaiShippingTHB: Number(form.estimatedThaiShippingTHB) || 0,
      weight: Number(form.weight) || 0,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="label">ชื่อ Lot</label>
          <input className="input" placeholder="เช่น Tokyo Drop, Lot มีนา, Pre-order ฤดูร้อน..."
            value={form.name} onChange={e => set('name', e.target.value)} autoFocus />
        </div>
        <div className="col-span-2">
          <label className="label">วันที่สั่ง *</label>
          <input type="date" className="input" value={form.orderDate} onChange={e => set('orderDate', e.target.value)} required />
        </div>

        <div>
          <label className="label">เรทแลกเงิน (GBP→THB) *</label>
          <input type="number" className="input" step="0.01" placeholder="44.50"
            value={form.exchangeRate} onChange={e => numField('exchangeRate', e.target.value)} required />
        </div>

        <div>
          <label className="label">ค่าธรรมเนียมบัตร (%)</label>
          <input type="number" className="input" step="0.01" placeholder="1.50"
            value={form.cardFeePercent} onChange={e => numField('cardFeePercent', e.target.value)} />
        </div>

        <div>
          <label className="label">ค่าส่งใน UK (GBP)</label>
          <input
            type="text"
            inputMode="decimal"
            className={`input font-mono ${ukShippingParts && ukShippingComputed !== null ? 'border-indigo-300 ring-1 ring-indigo-200' : ''}`}
            placeholder="0.00 หรือ 6.79 + 5.8"
            value={form.ukShippingGBP}
            onChange={e => set('ukShippingGBP', e.target.value)}
          />
          {ukShippingParts && ukShippingComputed !== null && (
            <p className="text-xs text-indigo-600 mt-1 flex items-center gap-1">
              <span className="opacity-60">{ukShippingParts.join(' + ')}</span>
              <span className="font-semibold">= £{ukShippingComputed}</span>
            </p>
          )}
          {ukShippingParts && ukShippingComputed === null && (
            <p className="text-xs text-red-400 mt-1">รูปแบบไม่ถูกต้อง</p>
          )}
        </div>

        <div>
          <label className="label">น้ำหนักรวม (kg)</label>
          <input type="number" className="input" step="0.1" placeholder="0.0"
            value={form.weight} onChange={e => numField('weight', e.target.value)} />
        </div>
      </div>

      <div className="bg-amber-50 rounded-xl p-3 space-y-3 border border-amber-100">
        <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide">ค่าส่งกลับไทย</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">ค่าส่งจริง (THB)</label>
            <input type="number" className="input" placeholder="กรอกเมื่อของถึงไทย"
              value={form.thaiShippingTHB ?? ''} onChange={e => set('thaiShippingTHB', e.target.value === '' ? '' : Number(e.target.value))} />
            <p className="text-xs text-slate-400 mt-1">กรอกทีหลังได้ ระบบจะคำนวณต้นทุนจริงใหม่อัตโนมัติ</p>
          </div>
          <div>
            <label className="label">ประมาณการ (THB)</label>
            <input type="number" className="input" placeholder="1500"
              value={form.estimatedThaiShippingTHB} onChange={e => numField('estimatedThaiShippingTHB', e.target.value)} />
            <p className="text-xs text-slate-400 mt-1">ใช้ประมาณต้นทุนก่อนของถึง</p>
          </div>
        </div>
      </div>

      <div>
        <label className="label">สถานะ Lot</label>
        <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
          {LOT_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div>
        <label className="label">หมายเหตุ</label>
        <textarea className="input min-h-[72px] resize-none" placeholder="บันทึกเพิ่มเติม..."
          value={form.notes} onChange={e => set('notes', e.target.value)} />
      </div>

      <div className="flex gap-2 pt-2">
        <button type="button" onClick={onClose} className="btn-secondary flex-1">ยกเลิก</button>
        <button type="submit" className="btn-primary flex-1">{lot ? 'บันทึกการแก้ไข' : 'สร้าง Lot'}</button>
      </div>
    </form>
  );
}
