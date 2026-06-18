import { useState } from 'react';
import { Upload, Link, Plus, X } from 'lucide-react';
import { compressImage } from '../utils/calculations';

export default function ImageInput({ images = [], onChange }) {
  const [urlInput, setUrlInput] = useState('');
  const [uploading, setUploading] = useState(false);
  const [urlError, setUrlError] = useState('');

  async function handleFiles(files) {
    setUploading(true);
    try {
      const compressed = await Promise.all([...files].map(f => compressImage(f)));
      onChange([...images, ...compressed]);
    } finally {
      setUploading(false);
    }
  }

  function addUrl() {
    const url = urlInput.trim();
    if (!url) return;
    try {
      new URL(url); // validate
      setUrlError('');
      onChange([...images, url]);
      setUrlInput('');
    } catch {
      setUrlError('URL ไม่ถูกต้อง');
    }
  }

  function remove(idx) {
    onChange(images.filter((_, i) => i !== idx));
  }

  return (
    <div className="space-y-2">
      {/* Thumbnails */}
      <div className="flex flex-wrap gap-2">
        {images.map((img, i) => (
          <div key={i} className="relative w-16 h-16 rounded-xl overflow-hidden border border-slate-200 group">
            <img
              src={img}
              alt=""
              className="w-full h-full object-cover"
              onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
            />
            <div className="hidden w-full h-full bg-slate-100 items-center justify-center text-slate-400 text-[10px] text-center px-1">
              โหลดไม่ได้
            </div>
            <button
              type="button"
              onClick={() => remove(i)}
              className="absolute top-0.5 right-0.5 w-4 h-4 bg-black/60 text-white rounded-full flex items-center justify-center hover:bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X size={10} />
            </button>
            {/* URL indicator */}
            {img.startsWith('http') && (
              <div className="absolute bottom-0.5 left-0.5">
                <Link size={9} className="text-white drop-shadow" />
              </div>
            )}
          </div>
        ))}

        {/* File upload button */}
        <label className={`w-16 h-16 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-colors shrink-0 ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
          <Upload size={15} className="text-slate-400" />
          <span className="text-[10px] text-slate-400 mt-0.5 leading-tight text-center">
            {uploading ? 'กำลัง\nบีบ...' : 'อัป\nโหลด'}
          </span>
          <input type="file" accept="image/*" multiple className="hidden" onChange={e => handleFiles(e.target.files)} />
        </label>
      </div>

      {/* URL input */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Link size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="url"
            className={`input pl-8 text-sm ${urlError ? 'border-rose-300 focus:ring-rose-300' : ''}`}
            placeholder="วาง URL รูปภาพ..."
            value={urlInput}
            onChange={e => { setUrlInput(e.target.value); setUrlError(''); }}
            onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addUrl())}
          />
        </div>
        <button
          type="button"
          onClick={addUrl}
          disabled={!urlInput.trim()}
          className="flex items-center gap-1 px-3 py-2 rounded-lg bg-indigo-50 text-indigo-700 text-sm font-medium hover:bg-indigo-100 transition-colors disabled:opacity-40 disabled:pointer-events-none shrink-0"
        >
          <Plus size={14} /> เพิ่ม
        </button>
      </div>
      {urlError && <p className="text-xs text-rose-500">{urlError}</p>}
    </div>
  );
}
