import { useCallback } from 'react';
import { Routes, Route, useNavigate, useParams, Navigate } from 'react-router-dom';
import { useStore } from './store/useStore';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import LotsPage from './pages/LotsPage';
import LotDetailPage from './pages/LotDetailPage';
import ItemsPage from './pages/ItemsPage';
import CatalogPage from './pages/CatalogPage';
import LoginPage from './pages/LoginPage';
import MigrationBanner from './components/MigrationBanner';

// แปลงชื่อหน้าแบบเดิม → path (เก็บ signature navigate(page, lotId) ไว้เพื่อไม่ต้องแก้ call site เดิม)
function useLegacyNavigate() {
  const nav = useNavigate();
  return useCallback((page, lotId = null) => {
    const map = { dashboard: '/', lots: '/lots', items: '/items', catalog: '/catalog' };
    const path = page === 'lot-detail' ? `/lots/${lotId}` : (map[page] || '/');
    nav(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [nav]);
}

function LotDetailRoute({ store, navigate }) {
  const { lotId } = useParams();
  return <LotDetailPage store={store} lotId={lotId} navigate={navigate} />;
}

function Splash({ text }) {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="text-center space-y-3">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-slate-500 text-sm">{text}</p>
      </div>
    </div>
  );
}

// เนื้อหาแอปจริง — mount เฉพาะตอนล็อกอินแล้ว เพื่อไม่ให้ Firestore listener
// ยิงตอนยังไม่มีสิทธิ์ (จะโดน permission-denied จาก security rules)
function AuthedApp() {
  const store = useStore();
  const navigate = useLegacyNavigate();

  if (store.loading) return <Splash text="กำลังโหลดข้อมูล..." />;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      {store.needsMigration && (
        <MigrationBanner
          onMigrate={store.migrateFromLocalStorage}
          onDismiss={store.dismissMigration}
        />
      )}
      <main className="pb-20 md:pb-10 md:pt-2">
        <Routes>
          <Route path="/"             element={<Dashboard store={store} navigate={navigate} />} />
          <Route path="/lots"         element={<LotsPage store={store} navigate={navigate} />} />
          <Route path="/lots/:lotId"  element={<LotDetailRoute store={store} navigate={navigate} />} />
          <Route path="/items"        element={<ItemsPage store={store} navigate={navigate} />} />
          <Route path="/catalog"      element={<CatalogPage store={store} />} />
          <Route path="*"             element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  const { user, loading } = useAuth();

  if (loading) return <Splash text="กำลังตรวจสอบสิทธิ์..." />;
  if (!user)   return <LoginPage />;
  return <AuthedApp />;
}
