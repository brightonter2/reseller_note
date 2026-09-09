import { useState, useMemo } from 'react';
import { Plus, Search, SlidersHorizontal, X, CheckSquare, Square, LayoutGrid, List } from 'lucide-react';
import Modal from '../components/Modal';
import ItemForm from '../components/ItemForm';
import ItemCard from '../components/ItemCard';
import ItemRow from '../components/ItemRow';
import collections from '../data/uvuCollections.json';
import { ITEM_STATUSES } from '../components/StatusBadge';

const STATUS_OPTS = ['ทั้งหมด', ...ITEM_STATUSES];

export default function ItemsPage({ store, navigate }) {
  const [showForm,      setShowForm]      = useState(false);
  const [editItem,      setEditItem]      = useState(null);
  const [showFilters,   setShowFilters]   = useState(false);

  const [search,          setSearch]          = useState('');
  const [filterStatus,    setFilterStatus]    = useState('ทั้งหมด');
  const [filterSize,      setFilterSize]      = useState('');
  const [filterCondition, setFilterCondition] = useState('');
  const [filterLot,       setFilterLot]       = useState('');
  const [filterDrop,      setFilterDrop]      = useState('');
  const [sortBy,          setSortBy]          = useState('newest');
  const [viewMode,        setViewMode]        = useState('grid');

  // Multi-select
  const [selectMode,    setSelectMode]    = useState(false);
  const [selectedIds,   setSelectedIds]   = useState(new Set());
  const [bulkStatus,    setBulkStatus]    = useState('พร้อมขาย');

  const { lots, items, catalogItems = [] } = store;
  const lotMap = useMemo(() => Object.fromEntries(lots.map(l => [l.id, l])), [lots]);

  const filtered = useMemo(() => {
    let list = items;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(i =>
        i.modelName?.toLowerCase().includes(q) ||
        i.collectionName?.toLowerCase().includes(q) ||
        i.size?.toLowerCase().includes(q)
      );
    }
    if (filterStatus !== 'ทั้งหมด') list = list.filter(i => i.status === filterStatus);
    if (filterSize)      list = list.filter(i => i.size === filterSize);
    if (filterCondition) list = list.filter(i => i.condition === filterCondition);
    if (filterLot)       list = list.filter(i => i.lotId === filterLot);
    if (filterDrop)      list = list.filter(i => i.collectionId === filterDrop);

    return [...list].sort((a, b) => {
      if (sortBy === 'newest') {
        const aDate = lotMap[a.lotId]?.orderDate || a.createdAt;
        const bDate = lotMap[b.lotId]?.orderDate || b.createdAt;
        return new Date(bDate) - new Date(aDate);
      }
      if (sortBy === 'price-asc')  return (a.listingPriceTHB || 0) - (b.listingPriceTHB || 0);
      if (sortBy === 'price-desc') return (b.listingPriceTHB || 0) - (a.listingPriceTHB || 0);
      if (sortBy === 'sold-newest') return new Date(b.saleDate || 0) - new Date(a.saleDate || 0);
      if (sortBy === 'sold-oldest') return new Date(a.saleDate || 0) - new Date(b.saleDate || 0);
      return 0;
    });
  }, [items, search, filterStatus, filterSize, filterCondition, filterLot, filterDrop, sortBy, lotMap]);

  const activeFilters = [filterStatus !== 'ทั้งหมด', filterSize, filterCondition, filterLot, filterDrop].filter(Boolean).length;

  // Select helpers
  const allFilteredSelected = filtered.length > 0 && filtered.every(i => selectedIds.has(i.id));

  function toggleSelect(id) {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function toggleSelectAll() {
    if (allFilteredSelected) {
      setSelectedIds(prev => {
        const next = new Set(prev);
        filtered.forEach(i => next.delete(i.id));
        return next;
      });
    } else {
      setSelectedIds(prev => {
        const next = new Set(prev);
        filtered.forEach(i => next.add(i.id));
        return next;
      });
    }
  }

  function exitSelectMode() {
    setSelectMode(false);
    setSelectedIds(new Set());
  }

  function applyBulkStatus() {
    selectedIds.forEach(id => store.updateItem(id, { status: bulkStatus }));
    exitSelectMode();
  }

  function handleSave(data, qty) {
    if (editItem) {
      store.updateItem(editItem.id, data);
    } else {
      const lotId = data.lotId;
      if (qty > 1) {
        store.addItems(Array.from({ length: qty }, () => ({ ...data, lotId })));
      } else {
        store.addItem(data);
      }
    }
    setShowForm(false);
    setEditItem(null);
  }

  function changeStatus(s) {
    setFilterStatus(s);
    if (s === 'ขายแล้ว') {
      setSortBy('sold-newest');
    } else if (sortBy.startsWith('sold-')) {
      setSortBy('newest');
    }
  }

  function clearFilters() {
    setFilterStatus('ทั้งหมด');
    setFilterSize('');
    setFilterCondition('');
    setFilterLot('');
    setFilterDrop('');
    setSearch('');
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-5 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-800">สินค้าทั้งหมด</h1>
        <div className="flex items-center gap-2">
          {!selectMode ? (
            <>
              <button
                onClick={() => setSelectMode(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-600 text-sm font-medium hover:bg-slate-50 transition-colors"
              >
                <CheckSquare size={15} /> เลือก
              </button>
              <button
                onClick={() => { setEditItem(null); setShowForm(true); }}
                className="btn-primary flex items-center gap-1.5 text-sm"
              >
                <Plus size={16} /> เพิ่มสินค้า
              </button>
            </>
          ) : (
            <button onClick={exitSelectMode} className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-600 text-sm font-medium hover:bg-slate-50 transition-colors">
              <X size={15} /> ยกเลิก
            </button>
          )}
        </div>
      </div>

      {/* Search + filter row */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-9"
            placeholder="ค้นหาชื่อรุ่น, collection, ไซส์..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
              <X size={14} />
            </button>
          )}
        </div>
        <div className="flex rounded-lg border border-slate-200 bg-white overflow-hidden">
          <button
            onClick={() => setViewMode('grid')}
            className={`px-2.5 py-2 transition-colors ${viewMode === 'grid' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50'}`}
            title="มุมมองการ์ด"
          >
            <LayoutGrid size={16} />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`px-2.5 py-2 transition-colors ${viewMode === 'list' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50'}`}
            title="มุมมองรายการ"
          >
            <List size={16} />
          </button>
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-medium transition-colors
            ${activeFilters > 0 ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'}`}
        >
          <SlidersHorizontal size={15} />
          {activeFilters > 0 ? `ฟิลเตอร์ (${activeFilters})` : 'ฟิลเตอร์'}
        </button>
      </div>

      {/* Status quick filter pills */}
      <div className="flex gap-1.5 overflow-x-auto scrollbar-hide">
        {STATUS_OPTS.map(s => (
          <button key={s} onClick={() => changeStatus(s)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-sm font-medium transition-colors
              ${filterStatus === s ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}>
            {s}
            {s !== 'ทั้งหมด' && (
              <span className="ml-1 text-xs opacity-70">{items.filter(i => i.status === s).length}</span>
            )}
          </button>
        ))}
      </div>

      {/* Expanded filters */}
      {showFilters && (
        <div className="card p-4 space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="label">ไซส์</label>
              <select className="input" value={filterSize} onChange={e => setFilterSize(e.target.value)}>
                <option value="">ทั้งหมด</option>
                {collections.sizes.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label">สภาพ</label>
              <select className="input" value={filterCondition} onChange={e => setFilterCondition(e.target.value)}>
                <option value="">ทั้งหมด</option>
                {collections.conditions.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Lot</label>
              <select className="input" value={filterLot} onChange={e => setFilterLot(e.target.value)}>
                <option value="">ทั้งหมด</option>
                {lots.map(l => (
                  <option key={l.id} value={l.id}>{l.name || l.orderDate}{l.notes ? ` · ${l.notes.slice(0, 15)}` : ''}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Collection</label>
              <select className="input" value={filterDrop} onChange={e => setFilterDrop(e.target.value)}>
                <option value="">ทั้งหมด</option>
                {collections.drops.map(d => <option key={d.id} value={d.id}>#{d.number} {d.name}</option>)}
              </select>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <label className="label inline-block mr-2">เรียงตาม</label>
              <select className="input w-auto inline-block" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                <option value="newest">วันที่สั่งล่าสุด</option>
                <option value="price-desc">ราคาสูง→ต่ำ</option>
                <option value="price-asc">ราคาต่ำ→สูง</option>
                {filterStatus === 'ขายแล้ว' && <option value="sold-newest">วันที่ขายล่าสุด</option>}
                {filterStatus === 'ขายแล้ว' && <option value="sold-oldest">วันที่ขายเก่าสุด</option>}
              </select>
            </div>
            {activeFilters > 0 && (
              <button onClick={clearFilters} className="text-sm text-rose-500 hover:text-rose-700 font-medium">
                ล้างฟิลเตอร์ทั้งหมด
              </button>
            )}
          </div>
        </div>
      )}

      {/* Results count / select-all bar */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">
          {selectMode && selectedIds.size > 0
            ? `เลือกแล้ว ${selectedIds.size} ชิ้น`
            : `แสดง ${filtered.length} จาก ${items.length} ชิ้น`}
        </p>
        {selectMode && (
          <button
            onClick={toggleSelectAll}
            className="flex items-center gap-1.5 text-sm text-indigo-600 hover:text-indigo-800 font-medium"
          >
            {allFilteredSelected
              ? <><CheckSquare size={15} /> ยกเลิกเลือกทั้งหมด</>
              : <><Square size={15} /> เลือกทั้งหมด ({filtered.length})</>}
          </button>
        )}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="card p-10 text-center text-slate-400">
          <p className="text-3xl mb-2">🔍</p>
          <p className="font-medium">ไม่พบสินค้า</p>
          {(search || activeFilters > 0) && (
            <button onClick={clearFilters} className="btn-secondary mt-3 text-sm">ล้างฟิลเตอร์</button>
          )}
        </div>
      ) : viewMode === 'list' ? (
        <div className={`flex flex-col gap-2 ${selectMode ? 'pb-24' : ''}`}>
          {filtered.map(item => {
            const lot = lotMap[item.lotId];
            const allLotItems = items.filter(i => i.lotId === item.lotId);
            return (
              <ItemRow
                key={item.id}
                item={item}
                lot={lot}
                allLotItems={allLotItems}
                useEstimate={lot?.useEstimate && !lot?.thaiShippingTHB}
                onEdit={(i) => { setEditItem(i); setShowForm(true); }}
                onDelete={(id) => { if (confirm('ลบสินค้านี้?')) store.deleteItem(id); }}
                onUnmarkSold={store.unmarkSold}
                onViewLot={id => navigate('lot-detail', id)}
                selectable={selectMode}
                selected={selectedIds.has(item.id)}
                onSelect={() => toggleSelect(item.id)}
              />
            );
          })}
        </div>
      ) : (
        <div className={`grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 ${selectMode ? 'pb-24' : ''}`}>
          {filtered.map(item => {
            const lot = lotMap[item.lotId];
            const allLotItems = items.filter(i => i.lotId === item.lotId);
            return (
              <ItemCard
                key={item.id}
                item={item}
                lot={lot}
                allLotItems={allLotItems}
                useEstimate={lot?.useEstimate && !lot?.thaiShippingTHB}
                onEdit={(i) => { setEditItem(i); setShowForm(true); }}
                onDelete={(id) => { if (confirm('ลบสินค้านี้?')) store.deleteItem(id); }}
                onMarkSold={store.markSold}
                onUnmarkSold={store.unmarkSold}
                onViewLot={id => navigate('lot-detail', id)}
                selectable={selectMode}
                selected={selectedIds.has(item.id)}
                onSelect={() => toggleSelect(item.id)}
              />
            );
          })}
        </div>
      )}

      {/* Bulk action bar */}
      {selectMode && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-2xl px-4 py-3">
          <div className="max-w-5xl mx-auto flex items-center gap-3 flex-wrap">
            <span className="text-sm font-medium text-slate-700 shrink-0">
              {selectedIds.size > 0 ? `${selectedIds.size} ชิ้น` : 'ยังไม่ได้เลือก'}
            </span>
            <div className="flex items-center gap-2 flex-1">
              <label className="text-sm text-slate-500 shrink-0">เปลี่ยนเป็น</label>
              <select
                className="input flex-1 max-w-[180px]"
                value={bulkStatus}
                onChange={e => setBulkStatus(e.target.value)}
              >
                {ITEM_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="flex gap-2 shrink-0">
              <button onClick={exitSelectMode} className="btn-secondary text-sm px-4">
                ยกเลิก
              </button>
              <button
                onClick={applyBulkStatus}
                disabled={selectedIds.size === 0}
                className="btn-primary text-sm px-4 disabled:opacity-40"
              >
                ยืนยัน
              </button>
            </div>
          </div>
        </div>
      )}

      {showForm && (
        <Modal
          title={editItem ? 'แก้ไขสินค้า' : 'เพิ่มสินค้าใหม่'}
          onClose={() => { setShowForm(false); setEditItem(null); }}
          size="lg"
        >
          <ItemForm
            item={editItem}
            lotId={null}
            lots={lots}
            catalogItems={catalogItems}
            onSave={handleSave}
            onClose={() => { setShowForm(false); setEditItem(null); }}
          />
        </Modal>
      )}
    </div>
  );
}
