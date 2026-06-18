import { useState, useMemo } from 'react';
import { Plus, Edit2, Trash2, FolderOpen, ImageOff } from 'lucide-react';
import Modal from '../components/Modal';
import CatalogForm from '../components/CatalogForm';

export default function CatalogPage({ store }) {
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [activeFolder, setActiveFolder] = useState('ทั้งหมด');

  const { catalogItems = [] } = store;

  const folders = useMemo(() => {
    const unique = [...new Set(catalogItems.map(c => c.folderName))].sort();
    return unique;
  }, [catalogItems]);

  const existingFolders = folders;

  const displayed = activeFolder === 'ทั้งหมด'
    ? catalogItems
    : catalogItems.filter(c => c.folderName === activeFolder);

  // Group by folder when showing all
  const grouped = useMemo(() => {
    if (activeFolder !== 'ทั้งหมด') return { [activeFolder]: displayed };
    return displayed.reduce((acc, item) => {
      acc[item.folderName] = acc[item.folderName] || [];
      acc[item.folderName].push(item);
      return acc;
    }, {});
  }, [displayed, activeFolder]);

  function handleSave(data) {
    if (editItem) {
      store.updateCatalogItem(editItem.id, data);
    } else {
      store.addCatalogItem(data);
    }
    setShowForm(false);
    setEditItem(null);
  }

  function handleEdit(item) {
    setEditItem(item);
    setShowForm(true);
  }

  function handleDelete(id) {
    if (confirm('ลบสินค้าต้นแบบนี้?')) store.deleteCatalogItem(id);
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-5 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">คลังสินค้าต้นแบบ</h1>
          <p className="text-sm text-slate-400 mt-0.5">จัดเก็บรูปและข้อมูลรุ่นไว้ล่วงหน้า — เพิ่มสินค้าเข้า Lot ได้ทันที</p>
        </div>
        <button onClick={() => { setEditItem(null); setShowForm(true); }}
          className="btn-primary flex items-center gap-1.5 text-sm shrink-0">
          <Plus size={16} /> เพิ่มต้นแบบ
        </button>
      </div>

      {catalogItems.length === 0 ? (
        <div className="card p-14 text-center text-slate-400">
          <FolderOpen size={48} strokeWidth={1} className="mx-auto mb-3 text-slate-300" />
          <p className="font-medium text-slate-600">ยังไม่มีสินค้าต้นแบบ</p>
          <p className="text-sm mt-1 max-w-xs mx-auto">
            เพิ่มสินค้าต้นแบบพร้อมรูป เช่น "Half Tight — Tokyo Drop" แล้วเวลาเพิ่มสินค้าใน Lot จะ prefill ให้อัตโนมัติ
          </p>
          <button onClick={() => setShowForm(true)} className="btn-primary mt-5 text-sm">
            เพิ่มต้นแบบแรก
          </button>
        </div>
      ) : (
        <>
          {/* Folder filter pills */}
          <div className="flex gap-1.5 overflow-x-auto scrollbar-hide">
            {['ทั้งหมด', ...folders].map(f => (
              <button key={f} onClick={() => setActiveFolder(f)}
                className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors
                  ${activeFolder === f ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}>
                {f !== 'ทั้งหมด' && <FolderOpen size={13} />}
                {f}
                <span className={`text-xs ${activeFolder === f ? 'text-indigo-200' : 'text-slate-400'}`}>
                  {f === 'ทั้งหมด' ? catalogItems.length : catalogItems.filter(c => c.folderName === f).length}
                </span>
              </button>
            ))}
          </div>

          {/* Grouped grid */}
          <div className="space-y-6">
            {Object.entries(grouped).map(([folder, items]) => (
              <div key={folder}>
                {activeFolder === 'ทั้งหมด' && (
                  <div className="flex items-center gap-2 mb-3">
                    <FolderOpen size={16} className="text-indigo-400" />
                    <h2 className="font-semibold text-slate-700">{folder}</h2>
                    <span className="text-sm text-slate-400">{items.length} รุ่น</span>
                  </div>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {items.map(item => (
                    <div key={item.id} className="card overflow-hidden group hover:shadow-md transition-shadow">
                      {/* Main image */}
                      <div className="aspect-square bg-slate-50 relative overflow-hidden">
                        {item.images?.[0] ? (
                          <img src={item.images[0]} alt={item.modelName}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 gap-1">
                            <ImageOff size={28} strokeWidth={1} />
                            <span className="text-xs">ยังไม่มีรูป</span>
                          </div>
                        )}
                        {/* Multi-image indicator */}
                        {item.images?.length > 1 && (
                          <div className="absolute bottom-1.5 right-1.5 flex gap-0.5">
                            {item.images.slice(0, 4).map((img, i) => (
                              <div key={i} className="w-5 h-5 rounded-sm overflow-hidden border border-white shadow-sm">
                                <img src={img} alt="" className="w-full h-full object-cover" />
                              </div>
                            ))}
                            {item.images.length > 4 && (
                              <div className="w-5 h-5 rounded-sm bg-black/50 border border-white flex items-center justify-center">
                                <span className="text-[8px] text-white font-bold">+{item.images.length - 4}</span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="p-2.5">
                        <p className="text-xs font-semibold text-slate-800 leading-tight line-clamp-2">{item.modelName}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <span className="text-[10px] bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded-full font-medium">
                            #{item.dropNumber} {item.collectionName}
                          </span>
                        </div>
                        {item.notes && (
                          <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">{item.notes}</p>
                        )}
                        {/* Actions */}
                        <div className="flex gap-1 mt-2">
                          <button onClick={() => handleEdit(item)}
                            className="flex-1 flex items-center justify-center gap-1 py-1 rounded-lg bg-slate-50 text-slate-500 text-xs hover:bg-indigo-50 hover:text-indigo-600 transition-colors">
                            <Edit2 size={11} /> แก้ไข
                          </button>
                          <button onClick={() => handleDelete(item.id)}
                            className="p-1 rounded-lg bg-slate-50 text-slate-400 hover:bg-rose-50 hover:text-rose-500 transition-colors">
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {showForm && (
        <Modal
          title={editItem ? 'แก้ไขต้นแบบ' : 'เพิ่มสินค้าต้นแบบ'}
          onClose={() => { setShowForm(false); setEditItem(null); }}
          size="md"
        >
          <CatalogForm
            item={editItem}
            existingFolders={existingFolders}
            onSave={handleSave}
            onClose={() => { setShowForm(false); setEditItem(null); }}
          />
        </Modal>
      )}
    </div>
  );
}
