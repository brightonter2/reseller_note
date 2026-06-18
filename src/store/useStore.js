import { useState, useEffect } from 'react';
import {
  collection, doc,
  onSnapshot, setDoc, updateDoc, deleteDoc, writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase';

const SETTINGS_KEY = 'depop_uvu_settings';
const MIGRATED_KEY = 'depop_uvu_migrated_v2';
const LEGACY_KEY   = 'depop_uvu_v1';

function loadSettings() {
  try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}; } catch { return {}; }
}

export function useStore() {
  const [lots,         setLots]         = useState([]);
  const [items,        setItems]        = useState([]);
  const [catalogItems, setCatalogItems] = useState([]);
  const [settings,     setSettingsState] = useState({
    defaultExchangeRate: 44.5,
    defaultCardFeePercent: 0,
    ...loadSettings(),
  });
  const [loading,   setLoading]   = useState(true);
  const [needsMigration, setNeedsMigration] = useState(false);

  /* ── Firestore real-time listeners ─────────────────────────────── */
  useEffect(() => {
    const ready = { lots: false, items: false, catalog: false };
    const check = () => {
      if (ready.lots && ready.items && ready.catalog) setLoading(false);
    };

    const unsub = [
      onSnapshot(collection(db, 'lots'), snap => {
        setLots(snap.docs.map(d => ({ ...d.data(), id: d.id }))
          .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')));
        ready.lots = true; check();
      }),
      onSnapshot(collection(db, 'items'), snap => {
        setItems(snap.docs.map(d => ({ ...d.data(), id: d.id })));
        ready.items = true; check();
      }),
      onSnapshot(collection(db, 'catalogItems'), snap => {
        setCatalogItems(snap.docs.map(d => ({ ...d.data(), id: d.id })));
        ready.catalog = true; check();
      }),
    ];

    return () => unsub.forEach(u => u());
  }, []);

  /* ── Detect legacy localStorage data (show migration prompt) ───── */
  useEffect(() => {
    if (!localStorage.getItem(MIGRATED_KEY) && localStorage.getItem(LEGACY_KEY)) {
      setNeedsMigration(true);
    }
  }, []);

  /* ── Migration: localStorage → Firestore ──────────────────────── */
  async function migrateFromLocalStorage() {
    try {
      const raw = localStorage.getItem(LEGACY_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);

      const batch = writeBatch(db);
      (data.lots || []).forEach(l => batch.set(doc(db, 'lots', l.id), l));
      (data.items || []).forEach(i => batch.set(doc(db, 'items', i.id), i));
      (data.catalogItems || []).forEach(c => batch.set(doc(db, 'catalogItems', c.id), c));
      await batch.commit();

      localStorage.setItem(MIGRATED_KEY, '1');
      setNeedsMigration(false);
    } catch (err) {
      console.error('Migration failed:', err);
      throw err;
    }
  }

  function dismissMigration() {
    localStorage.setItem(MIGRATED_KEY, '1');
    setNeedsMigration(false);
  }

  /* ── Settings (kept local — just 2 config values) ──────────────── */
  function updateSettings(data) {
    const next = { ...settings, ...data };
    setSettingsState(next);
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  }

  /* ── Lot CRUD ───────────────────────────────────────────────────── */
  function addLot(lot) {
    const id = `lot-${Date.now()}`;
    const newLot = { ...lot, id, useEstimate: false, createdAt: new Date().toISOString() };
    setDoc(doc(db, 'lots', id), newLot);
    return id;
  }
  function updateLot(id, data) {
    updateDoc(doc(db, 'lots', id), data);
  }
  function deleteLot(id) {
    deleteDoc(doc(db, 'lots', id));
    items.filter(i => i.lotId === id).forEach(i => deleteDoc(doc(db, 'items', i.id)));
  }
  function toggleLotEstimate(id) {
    const lot = lots.find(l => l.id === id);
    if (lot) updateDoc(doc(db, 'lots', id), { useEstimate: !lot.useEstimate });
  }

  /* ── Item CRUD ──────────────────────────────────────────────────── */
  function addItem(item) {
    const id = `item-${Date.now()}`;
    const newItem = { ...item, id, createdAt: new Date().toISOString() };
    setDoc(doc(db, 'items', id), newItem);
    return id;
  }
  function addItems(arr) {
    const ts = Date.now();
    const batch = writeBatch(db);
    arr.forEach((item, i) => {
      const id = `item-${ts}-${i}`;
      batch.set(doc(db, 'items', id), { ...item, id, createdAt: new Date().toISOString() });
    });
    batch.commit();
  }
  function updateItem(id, data) {
    updateDoc(doc(db, 'items', id), data);
  }
  function deleteItem(id) {
    deleteDoc(doc(db, 'items', id));
  }
  function markSold(id, price, date) {
    updateDoc(doc(db, 'items', id), {
      status: 'ขายแล้ว',
      actualSalePriceTHB: price,
      saleDate: date || new Date().toISOString().slice(0, 10),
    });
  }
  function unmarkSold(id) {
    updateDoc(doc(db, 'items', id), {
      status: 'พร้อมขาย',
      actualSalePriceTHB: null,
      saleDate: null,
    });
  }

  /* ── Catalog CRUD ───────────────────────────────────────────────── */
  function addCatalogItem(item) {
    const id = `cat-${Date.now()}`;
    const newItem = { ...item, id, createdAt: new Date().toISOString() };
    setDoc(doc(db, 'catalogItems', id), newItem);
    return id;
  }
  function updateCatalogItem(id, data) {
    updateDoc(doc(db, 'catalogItems', id), data);
  }
  function deleteCatalogItem(id) {
    deleteDoc(doc(db, 'catalogItems', id));
  }

  return {
    lots, items, catalogItems, settings, loading,
    needsMigration, migrateFromLocalStorage, dismissMigration,
    addLot, updateLot, deleteLot, toggleLotEstimate,
    addItem, addItems, updateItem, deleteItem, markSold, unmarkSold,
    updateSettings,
    addCatalogItem, updateCatalogItem, deleteCatalogItem,
  };
}
