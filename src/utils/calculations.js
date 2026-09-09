export const fmt = {
  thb: (n) => new Intl.NumberFormat('th-TH', {
    style: 'currency', currency: 'THB',
    minimumFractionDigits: 0, maximumFractionDigits: 0,
  }).format(n || 0),
  gbp: (n) => new Intl.NumberFormat('en-GB', {
    style: 'currency', currency: 'GBP',
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(n || 0),
  pct: (n) => `${(n || 0).toFixed(1)}%`,
  num: (n) => new Intl.NumberFormat('th-TH').format(Math.round(n || 0)),
};

export function calcItemCost(item, lot, lotItems, useEstimate = false) {
  if (!lot) return 0;
  const count = Math.max(lotItems.length, 1);
  const rate = lot.exchangeRate || 1;
  const fee = 1 + (lot.cardFeePercent || 0) / 100;

  const purchaseTHB = (item.purchasePriceGBP || 0) * rate * fee;
  const ukShippingTHB = ((lot.ukShippingGBP || 0) * rate * fee) / count;

  let thaiPerItem = 0;
  if (lot.thaiShippingTHB) {
    thaiPerItem = lot.thaiShippingTHB / count;
  } else if (useEstimate && lot.estimatedThaiShippingTHB) {
    thaiPerItem = lot.estimatedThaiShippingTHB / count;
  }

  return purchaseTHB + ukShippingTHB + thaiPerItem;
}

// สถานะที่ถือว่า "จบแล้ว" — ไม่อยู่ในสต็อกอีกต่อไป
export const CLEARED_STATUSES = new Set(['ขายแล้ว', 'เก็บใส่']);
export const isCleared = (item) => CLEARED_STATUSES.has(item.status);

export function calcItemProfit(item, lot, lotItems, useEstimate = false) {
  const cost = calcItemCost(item, lot, lotItems, useEstimate);
  // เก็บใส่ = ไม่มีรายได้ (revenue = 0), ขายแล้ว = ราคาขายจริง, อื่นๆ = ราคาตั้งขาย
  const revenue = item.status === 'ขายแล้ว'
    ? (item.actualSalePriceTHB || 0)
    : item.status === 'เก็บใส่'
      ? 0
      : (item.listingPriceTHB || 0);
  return revenue - cost;
}

export function calcLotSummary(lot, allItems, useEstimate = false) {
  const lotItems = allItems.filter(i => i.lotId === lot.id);
  const sold   = lotItems.filter(isCleared);          // ขายแล้ว + เก็บใส่
  const unsold = lotItems.filter(i => !isCleared(i)); // ยังอยู่ในสต็อก
  const reserved = lotItems.filter(i => i.status === 'จองแล้ว');
  const available = lotItems.filter(i => i.status === 'พร้อมขาย');

  const totalCost = lotItems.reduce((s, i) => s + calcItemCost(i, lot, lotItems, useEstimate), 0);
  const actualRevenue = sold
    .filter(i => i.status === 'ขายแล้ว')
    .reduce((s, i) => s + (i.actualSalePriceTHB || 0), 0);
  const projectedRevenue = unsold.reduce((s, i) => s + (i.listingPriceTHB || 0), 0);
  const totalProjected = actualRevenue + projectedRevenue;

  const soldCost = sold.reduce((s, i) => s + calcItemCost(i, lot, lotItems, useEstimate), 0);

  return {
    lotItems,
    itemCount: lotItems.length,
    soldCount: sold.length,
    remainingCount: lotItems.length - sold.length,
    unsoldCount: available.length,
    reservedCount: reserved.length,
    totalCost,
    actualRevenue,
    projectedRevenue,
    totalProjected,
    actualProfit: actualRevenue - soldCost,
    projectedProfit: totalProjected - totalCost,
    margin: totalProjected > 0 ? ((totalProjected - totalCost) / totalProjected) * 100 : 0,
    actualMargin: actualRevenue > 0
      ? ((actualRevenue - soldCost) / actualRevenue) * 100
      : (soldCost > 0 ? -100 : 0),
  };
}

export function calcDashboard(lots, allItems, useEstimate = false) {
  const summaries = lots.map(lot => ({ lot, ...calcLotSummary(lot, allItems, useEstimate) }));

  const totalCost = summaries.reduce((s, x) => s + x.totalCost, 0);
  const totalProjected = summaries.reduce((s, x) => s + x.totalProjected, 0);
  const actualRevenue = summaries.reduce((s, x) => s + x.actualRevenue, 0);
  const projectedProfit = totalProjected - totalCost;

  const soldItems      = allItems.filter(isCleared);
  const availableItems = allItems.filter(i => i.status === 'พร้อมขาย');
  const reservedItems  = allItems.filter(i => i.status === 'จองแล้ว');

  const unsoldStockValue = allItems
    .filter(i => !isCleared(i))
    .reduce((s, i) => s + (i.listingPriceTHB || 0), 0);

  return {
    totalCost,
    totalProjected,
    actualRevenue,
    projectedProfit,
    actualProfit: summaries.reduce((s, x) => s + x.actualProfit, 0),
    margin: totalProjected > 0 ? (projectedProfit / totalProjected) * 100 : 0,
    avgProfitPerItem: allItems.length > 0 ? projectedProfit / allItems.length : 0,
    totalItems: allItems.length,
    soldCount: soldItems.length,
    availableCount: availableItems.length,
    reservedCount: reservedItems.length,
    unsoldStockValue,
    summaries,
  };
}

const TH_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

function monthLabel(monthKey) {
  const [y, m] = monthKey.split('-');
  return `${TH_MONTHS[Number(m) - 1]} ${String(Number(y) + 543).slice(-2)}`;
}

// Revenue / cost / profit ของชิ้นที่ "ขายแล้ว" จัดกลุ่มตามเดือนของ saleDate
export function calcMonthlyStats(lots, items, useEstimate = false) {
  const lotMap = Object.fromEntries(lots.map(l => [l.id, l]));
  const lotItemsCache = {};
  const getLotItems = (lotId) =>
    (lotItemsCache[lotId] ||= items.filter(i => i.lotId === lotId));

  const byMonth = {};
  items
    .filter(i => i.status === 'ขายแล้ว' && i.saleDate)
    .forEach(i => {
      const key = i.saleDate.slice(0, 7); // YYYY-MM
      const lot = lotMap[i.lotId];
      const cost = calcItemCost(i, lot, getLotItems(i.lotId), useEstimate);
      const revenue = i.actualSalePriceTHB || 0;
      const bucket = (byMonth[key] ||= { month: key, label: monthLabel(key), revenue: 0, cost: 0, profit: 0, soldCount: 0 });
      bucket.revenue += revenue;
      bucket.cost += cost;
      bucket.profit += revenue - cost;
      bucket.soldCount += 1;
    });

  return Object.values(byMonth).sort((a, b) => a.month.localeCompare(b.month));
}

// นับชิ้นตามสถานะ + sell-through rate
export function calcInventoryBreakdown(items) {
  const counts = { 'กำลังมา': 0, 'พร้อมขาย': 0, 'จองแล้ว': 0, 'ขายแล้ว': 0, 'เก็บใส่': 0 };
  items.forEach(i => {
    if (counts[i.status] !== undefined) counts[i.status] += 1;
  });
  const total = items.length;
  const clearedCount = counts['ขายแล้ว'] + counts['เก็บใส่'];
  return {
    counts,
    total,
    sellThrough: total > 0 ? (clearedCount / total) * 100 : 0,
  };
}

// Lot ที่ยังขายไม่หมด เรียงตามอายุ (วันนับจาก orderDate) มาก→น้อย
export function calcStockAging(lots, allItems, today = new Date(), useEstimate = false) {
  const now = today instanceof Date ? today : new Date(today);
  return lots
    .map(lot => {
      const lotItems = allItems.filter(i => i.lotId === lot.id);
      const unsold = lotItems.filter(i => !isCleared(i));
      if (unsold.length === 0) return null;
      const est = lot.useEstimate && !lot.thaiShippingTHB ? true : useEstimate;
      const capitalTied = unsold.reduce((s, i) => s + calcItemCost(i, lot, lotItems, est), 0);
      const listingValue = unsold.reduce((s, i) => s + (i.listingPriceTHB || 0), 0);
      const ageDays = lot.orderDate
        ? Math.max(0, Math.round((now - new Date(lot.orderDate)) / 86400000))
        : 0;
      return { lot, ageDays, remainingCount: unsold.length, capitalTied, listingValue };
    })
    .filter(Boolean)
    .sort((a, b) => b.ageDays - a.ageDays);
}

export async function compressImage(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const max = 700;
        let { width: w, height: h } = img;
        if (w > h ? w > max : h > max) {
          if (w > h) { h = Math.round(h * max / w); w = max; }
          else { w = Math.round(w * max / h); h = max; }
        }
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        const webp = canvas.toDataURL('image/webp', 0.85);
resolve(webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}
