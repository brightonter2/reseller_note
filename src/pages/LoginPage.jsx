import { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, LogIn, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ERROR_TH = {
  'auth/invalid-email':        'รูปแบบอีเมลไม่ถูกต้อง',
  'auth/user-disabled':        'บัญชีนี้ถูกระงับการใช้งาน',
  'auth/user-not-found':       'ไม่พบบัญชีนี้ในระบบ',
  'auth/wrong-password':       'รหัสผ่านไม่ถูกต้อง',
  'auth/invalid-credential':   'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
  'auth/too-many-requests':    'พยายามเข้าสู่ระบบบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่',
  'auth/network-request-failed':'เชื่อมต่อเครือข่ายไม่สำเร็จ',
  'auth/operation-not-allowed':'ยังไม่ได้เปิดใช้งาน Email/Password ใน Firebase Console',
};

export default function LoginPage() {
  const { signIn } = useAuth();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPw,   setShowPw]   = useState(false);
  const [error,    setError]    = useState('');
  const [busy,     setBusy]     = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (busy) return;
    setError('');
    setBusy(true);
    try {
      await signIn(email, password, remember);
    } catch (err) {
      setError(ERROR_TH[err?.code] || 'เข้าสู่ระบบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="flex flex-col items-center gap-3 mb-8">
          <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
            <span className="text-white font-bold text-xl">U</span>
          </div>
          <div className="text-center">
            <h1 className="font-bold text-slate-800 text-xl">UVU Import Manager</h1>
            <p className="text-slate-500 text-sm mt-0.5">เข้าสู่ระบบเพื่อจัดการข้อมูล</p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-4"
        >
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 bg-rose-50 text-rose-700 text-sm rounded-xl px-3 py-2.5"
            >
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">
              อีเมล
            </label>
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                autoComplete="username"
                autoFocus
                placeholder="you@example.com"
                className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-slate-200 bg-white
                           placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500
                           focus:border-transparent transition"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="password" className="block text-sm font-medium text-slate-700">
              รหัสผ่าน
            </label>
            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="password"
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full pl-9 pr-10 py-2.5 text-sm rounded-xl border border-slate-200 bg-white
                           placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500
                           focus:border-transparent transition"
              />
              <button
                type="button"
                onClick={() => setShowPw(v => !v)}
                aria-label={showPw ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400
                           hover:text-slate-600 hover:bg-slate-50 transition"
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-600 select-none cursor-pointer">
            <input
              type="checkbox"
              checked={remember}
              onChange={e => setRemember(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            จดจำการเข้าสู่ระบบ
          </label>

          <button
            type="submit"
            disabled={busy}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white text-sm font-medium
                       py-2.5 rounded-xl hover:bg-indigo-700 active:bg-indigo-800 transition
                       disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {busy ? (
              <>
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                กำลังเข้าสู่ระบบ...
              </>
            ) : (
              <>
                <LogIn size={16} />
                เข้าสู่ระบบ
              </>
            )}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400 mt-6">
          เฉพาะผู้ใช้ที่ได้รับอนุญาตเท่านั้น
        </p>
      </div>
    </div>
  );
}
