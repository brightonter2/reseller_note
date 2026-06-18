const LOT_COLORS = {
  'สั่งแล้ว':       'bg-blue-100 text-blue-700',
  'อยู่ที่โกดัง UK': 'bg-purple-100 text-purple-700',
  'กำลังส่งกลับ':   'bg-amber-100 text-amber-700',
  'ถึงไทยแล้ว':     'bg-emerald-100 text-emerald-700',
};

const ITEM_COLORS = {
  'กำลังมา':  'bg-sky-100 text-sky-700',
  'พร้อมขาย': 'bg-emerald-100 text-emerald-700',
  'จองแล้ว':  'bg-amber-100 text-amber-700',
  'ขายแล้ว':  'bg-slate-100 text-slate-500',
  'เก็บใส่':  'bg-rose-100 text-rose-600',
};

export default function StatusBadge({ status, type = 'item', className = '' }) {
  const colors = type === 'lot' ? LOT_COLORS : ITEM_COLORS;
  const cls = colors[status] || 'bg-slate-100 text-slate-500';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${cls} ${className}`}>
      {status}
    </span>
  );
}

export const LOT_STATUSES = Object.keys(LOT_COLORS);
export const ITEM_STATUSES = Object.keys(ITEM_COLORS);
