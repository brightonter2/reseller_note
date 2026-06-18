import { useState, useMemo } from 'react';
import { Search, X, FolderOpen } from 'lucide-react';

export default function CatalogPicker({ catalogItems, onSelect, onClose }) {
  const [search, setSearch] = useState('');
  const [activeFolder, setActiveFolder] = useState('ทั้งหมด');

  const folders = useMemo(() => {
    const unique = [...new Set(catalogItems.map(c => c.folderName))].sort();
    return ['ทั้งหมด', ...unique];
  }, [catalogItems]);

  const filtered = useMemo(() => {
    let list = catalogItems;
    if (activeFolder !== 'ทั้งหมด') list = list.filter(c => c.folderName === activeFolder);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(c =>
        c.folderName?.toLowerCase().includes(q) ||
        c.modelName?.toLowerCase().includes(q) ||
        c.collectionName?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [catalogItems, activeFolder, search]);

  // Group by folder for display
  const grouped = useMemo(() => {
    if (activeFolder !== 'ทั้งหมด') return { [activeFolder]: filtered };
    return filtered.reduce((acc, item) => {
      acc[item.folderName] = acc[item.folderName] || [];
      acc[item.folderName].push(item);
      return acc;
    }, {});
  }, [filtered, activeFolder]);

  if (catalogItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-14 text-slate-400 gap-3">
        <FolderOpen size={40} strokeWidth={1.2} />
        <div className="text-center">
          <p className="font-medium">ยังไม่มีสินค้าในคลัง</p>
          <p className="text-sm mt-1">ไปหน้า "คลัง" เพื่อเพิ่มสินค้าต้นแบบก่อน</p>
        </div>
        <button onClick={onClose} className="btn-secondary text-sm mt-1">ปิด</button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full gap-3">
      {/* Search */}
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          className="input pl-8 text-sm"
          placeholder="ค้นหาชื่อรุ่น, collection, โฟลเดอร์..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          autoFocus
        />
        {search && (
          <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400">
            <X size={13} />
          </button>
        )}
      </div>

      {/* Folder pills */}
      <div className="flex gap-1.5 overflow-x-auto scrollbar-hide -mx-1 px-1">
        {folders.map(f => (
          <button key={f} onClick={() => setActiveFolder(f)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-colors
              ${activeFolder === f ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
            {f}
          </button>
        ))}
      </div>

      {/* Results */}
      <div className="overflow-y-auto flex-1 space-y-4 -mx-1 px-1">
        {Object.keys(grouped).length === 0 ? (
          <p className="text-center text-slate-400 text-sm py-8">ไม่พบสินค้า</p>
        ) : (
          Object.entries(grouped).map(([folder, items]) => (
            <div key={folder}>
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                <FolderOpen size={13} /> {folder}
                <span className="text-slate-400 font-normal normal-case">({items.length})</span>
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {items.map(item => (
                  <button
                    key={item.id}
                    onClick={() => onSelect(item)}
                    className="group text-left card overflow-hidden hover:border-indigo-300 hover:shadow-md transition-all active:scale-95"
                  >
                    {/* Image */}
                    <div className="aspect-square bg-slate-50 overflow-hidden">
                      {item.images?.[0] ? (
                        <img src={item.images[0]} alt={item.modelName}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-200">
                          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                            <rect x="3" y="3" width="18" height="18" rx="2" />
                            <circle cx="8.5" cy="8.5" r="1.5" />
                            <polyline points="21 15 16 10 5 21" />
                          </svg>
                        </div>
                      )}
                    </div>
                    {/* Info */}
                    <div className="p-2">
                      <p className="text-xs font-semibold text-slate-800 leading-tight line-clamp-2">{item.modelName}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">#{item.dropNumber} {item.collectionName}</p>
                      {item.images?.length > 1 && (
                        <p className="text-[10px] text-indigo-500 mt-0.5">{item.images.length} รูป</p>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
