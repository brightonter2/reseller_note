import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingBag, BookImage, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const TABS = [
  { id: 'dashboard', path: '/',        label: 'ภาพรวม',  Icon: LayoutDashboard },
  { id: 'lots',      path: '/lots',    label: 'Lots',    Icon: Package },
  { id: 'items',     path: '/items',   label: 'สินค้า',  Icon: ShoppingBag },
  { id: 'catalog',   path: '/catalog', label: 'คลัง',    Icon: BookImage },
];

export default function Navbar() {
  const { pathname } = useLocation();
  const { user, signOut } = useAuth();
  // ให้ /lots/:id ยัง highlight tab "Lots"
  const isActive = (path) =>
    path === '/' ? pathname === '/' : pathname.startsWith(path);

  const handleSignOut = () => {
    if (window.confirm('ออกจากระบบ?')) signOut();
  };

  return (
    <>
      {/* Desktop top bar */}
      <header className="hidden md:flex items-center justify-between bg-white border-b border-slate-100 px-6 py-3 sticky top-0 z-40 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center">
            <span className="text-white font-bold text-sm">U</span>
          </div>
          <span className="font-bold text-slate-800 text-lg">UVU Import</span>
        </div>
        <nav className="flex gap-1">
          {TABS.map(({ id, path, label, Icon }) => (
            <NavLink
              key={id}
              to={path}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors
                ${isActive(path) ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 max-w-[180px] truncate">{user?.email}</span>
          <button
            onClick={handleSignOut}
            title="ออกจากระบบ"
            aria-label="ออกจากระบบ"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium
                       text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
          >
            <LogOut size={16} />
            ออกจากระบบ
          </button>
        </div>
      </header>

      {/* Mobile top bar */}
      <header className="md:hidden flex items-center gap-2 bg-white border-b border-slate-100 px-4 py-3 sticky top-0 z-40 shadow-sm">
        <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center">
          <span className="text-white font-bold text-xs">U</span>
        </div>
        <span className="font-bold text-slate-800">UVU Import Manager</span>
        <button
          onClick={handleSignOut}
          aria-label="ออกจากระบบ"
          className="ml-auto p-2 -mr-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
        >
          <LogOut size={18} />
        </button>
      </header>

      {/* Mobile bottom tab bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-100">
        <div className="flex">
          {TABS.map(({ id, path, label, Icon }) => {
            const active = isActive(path);
            return (
              <NavLink
                key={id}
                to={path}
                className={`flex-1 flex flex-col items-center gap-0.5 py-2.5 text-xs font-medium transition-colors
                  ${active ? 'text-indigo-600' : 'text-slate-400'}`}
              >
                <Icon size={20} strokeWidth={active ? 2.5 : 1.8} />
                {label}
              </NavLink>
            );
          })}
        </div>
      </nav>
    </>
  );
}
