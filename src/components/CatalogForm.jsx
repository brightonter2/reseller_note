import { useState } from 'react';
import ImageInput from './ImageInput'; // catalog template form
import collections from '../data/uvuCollections.json';

const EMPTY = {
  folderName: '',
  collectionId: '',
  collectionName: '',
  dropNumber: null,
  modelName: '',
  images: [],
  notes: '',
};

export default function CatalogForm({ item, existingFolders, onSave, onClose }) {
  const [form, setForm] = useState(() => item ? { ...item } : { ...EMPTY });
  const [showFolderSuggestions, setShowFolderSuggestions] = useState(false);
  const [showModelSuggestions, setShowModelSuggestions] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const selectedDrop = collections.drops.find(d => d.id === form.collectionId);
  const filteredFolders = existingFolders.filter(f =>
    f.toLowerCase().includes(form.folderName.toLowerCase()) && f !== form.folderName
  );

  function handleDropChange(dropId) {
    const drop = collections.drops.find(d => d.id === dropId);
    setForm(f => ({
      ...f,
      collectionId: dropId,
      collectionName: drop?.name || '',
      dropNumber: drop?.number || null,
      modelName: '',
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSave(form);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Folder name with suggestions */}
      <div className="relative">
        <label className="label">โฟลเดอร์ *</label>
        <input
          className="input"
          placeholder="เช่น Half Tight, Split Shorts, T-shirt..."
          value={form.folderName}
          onChange={e => { set('folderName', e.target.value); setShowFolderSuggestions(true); }}
          onBlur={() => setTimeout(() => setShowFolderSuggestions(false), 150)}
          onFocus={() => setShowFolderSuggestions(true)}
          required
          autoComplete="off"
        />
        {showFolderSuggestions && filteredFolders.length > 0 && (
          <div className="absolute z-10 w-full bg-white border border-slate-200 rounded-xl shadow-lg mt-1 overflow-hidden">
            {filteredFolders.map(f => (
              <button
                key={f}
                type="button"
                className="w-full text-left px-3 py-2.5 text-sm hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                onClick={() => { set('folderName', f); setShowFolderSuggestions(false); }}
              >
                {f}
              </button>
            ))}
          </div>
        )}
        <p className="text-xs text-slate-400 mt-1">
          {existingFolders.length > 0
            ? `โฟลเดอร์ที่มีอยู่: ${existingFolders.join(', ')}`
            : 'พิมพ์ชื่อโฟลเดอร์ใหม่ หรือเลือกที่มีอยู่'}
        </p>
      </div>

      {/* Collection + Model */}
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

      {/* Images */}
      <div>
        <label className="label">รูปภาพต้นแบบ</label>
        <ImageInput images={form.images || []} onChange={imgs => set('images', imgs)} />
      </div>

      <div>
        <label className="label">หมายเหตุ</label>
        <textarea className="input min-h-[60px] resize-none" placeholder="บันทึกเพิ่มเติม..."
          value={form.notes} onChange={e => set('notes', e.target.value)} />
      </div>

      <div className="flex gap-2 pt-2">
        <button type="button" onClick={onClose} className="btn-secondary flex-1">ยกเลิก</button>
        <button type="submit" className="btn-primary flex-1">
          {item ? 'บันทึกการแก้ไข' : 'เพิ่มในคลัง'}
        </button>
      </div>
    </form>
  );
}
