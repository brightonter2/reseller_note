import { useState } from 'react';

export default function MigrationBanner({ onMigrate, onDismiss }) {
  const [status, setStatus] = useState('idle'); // idle | loading | done | error

  async function handleMigrate() {
    setStatus('loading');
    try {
      await onMigrate();
      setStatus('done');
      setTimeout(() => {}, 2000);
    } catch {
      setStatus('error');
    }
  }

  if (status === 'done') {
    return (
      <div className="bg-green-50 border-b border-green-200 px-4 py-3 flex items-center justify-center gap-2 text-sm text-green-700">
        <span>✅</span>
        <span>ย้ายข้อมูลสำเร็จ! ข้อมูลทั้งหมดอยู่ใน Firebase แล้ว</span>
      </div>
    );
  }

  return (
    <div className="bg-amber-50 border-b border-amber-200 px-4 py-3">
      <div className="max-w-2xl mx-auto flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2 text-sm text-amber-800">
          <span>📦</span>
          <span>พบข้อมูลเก่าใน browser — ต้องการย้ายไป Firebase ไหม?</span>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={onDismiss}
            className="text-xs text-amber-600 hover:text-amber-800 px-3 py-1.5 rounded-lg hover:bg-amber-100 transition-colors"
          >
            ไม่ต้องการ
          </button>
          <button
            onClick={handleMigrate}
            disabled={status === 'loading'}
            className="text-xs bg-amber-500 hover:bg-amber-600 disabled:opacity-60 text-white px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1.5"
          >
            {status === 'loading' ? (
              <>
                <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                กำลังย้าย...
              </>
            ) : '🔥 ย้ายข้อมูลไป Firebase'}
          </button>
          {status === 'error' && (
            <span className="text-xs text-red-600 self-center">เกิดข้อผิดพลาด ลองใหม่</span>
          )}
        </div>
      </div>
    </div>
  );
}
