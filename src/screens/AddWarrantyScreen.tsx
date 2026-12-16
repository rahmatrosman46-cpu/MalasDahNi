import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CalendarCheck,
  Check,
  ReceiptText,
  ScanLine,
  Store,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WarrantyCategory } from '../types';
import {
  addMonthsToISO,
  daysRemainingFromToday,
  formatDateLongMS,
  getLocalTodayISO,
} from '../utils/format';

const WARRANTY_CATEGORIES: WarrantyCategory[] = [
  'Elektronik',
  'Perkakasan Rumah',
  'Gajet',
  'Lain-lain',
];

const DURATIONS = [
  { label: '6 Bulan', months: 6 },
  { label: '1 Tahun', months: 12 },
  { label: '2 Tahun', months: 24 },
  { label: 'Tersuai', months: 0 },
];

export function AddWarrantyScreen() {
  const {
    user,
    navigate,
    addWarranty,
    linkedWarrantyReceiptId,
    setLinkedWarrantyReceiptId,
    receipts,
  } = useApp();

  const linkedReceipt = useMemo(
    () => receipts.find((r) => r.id === linkedWarrantyReceiptId),
    [receipts, linkedWarrantyReceiptId]
  );

  const defaultPurchaseISO = linkedReceipt?.dateISO || (user ? getLocalTodayISO() : '2026-01-15');
  const [productName, setProductName] = useState(
    linkedReceipt?.items[0]?.name || (user ? '' : 'Apple AirPods Pro (Gen 2)')
  );
  const [storeName, setStoreName] = useState(
    linkedReceipt?.merchant || (user ? '' : 'Switch')
  );
  const [category, setCategory] = useState<WarrantyCategory>('Elektronik');
  const [purchaseDateISO, setPurchaseDateISO] = useState(defaultPurchaseISO);
  const [durationLabel, setDurationLabel] = useState('1 Tahun');
  const [customExpiryISO, setCustomExpiryISO] = useState(
    addMonthsToISO(defaultPurchaseISO, 12)
  );
  const [autoReminder, setAutoReminder] = useState(true);
  const [saving, setSaving] = useState(false);

  const expiryDateISO = useMemo(() => {
    const found = DURATIONS.find((d) => d.label === durationLabel);
    if (!found || found.months === 0) return customExpiryISO;
    return addMonthsToISO(purchaseDateISO, found.months);
  }, [durationLabel, purchaseDateISO, customExpiryISO]);

  const isExpiredPreview = useMemo(
    () => daysRemainingFromToday(expiryDateISO) < 0,
    [expiryDateISO]
  );

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await addWarranty({
        productName: productName.trim() || 'Produk Baharu',
        storeName: storeName.trim() || 'Kedai',
        category,
        purchaseDateISO,
        durationLabel,
        expiryDateISO,
        linkedReceiptId: linkedWarrantyReceiptId || '',
        autoReminder,
      });
      setLinkedWarrantyReceiptId('');
      navigate('warranties');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f7fb] text-slate-900 relative pb-12">
      {/* TopAppBar */}
      <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-xl mx-auto flex justify-between items-center px-5 py-2.5">
          <button
            type="button"
            aria-label="Kembali"
            onClick={() => {
              setLinkedWarrantyReceiptId('');
              navigate('warranties');
            }}
            className="w-11 h-11 rounded-full flex items-center justify-center text-slate-800 hover:bg-slate-100 active:scale-95 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display text-lg font-bold text-slate-900 tracking-tight text-center">
            Tambah Waranti Baharu
          </h1>
          <div className="w-11 h-11" />
        </div>
      </header>

      <main className="relative z-10 max-w-xl mx-auto px-5 pt-6 space-y-6">
        {/* Pautan Resit (Pilihan) */}
        <section className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3 gap-2">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Pautan Resit
            </h2>
            {linkedReceipt ? (
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-800 bg-cyan-50 border border-cyan-200 px-2.5 py-1 rounded-lg">
                <span className="truncate max-w-[140px]">
                  {linkedReceipt.merchant}
                </span>
                <button
                  type="button"
                  aria-label="Buang pautan resit"
                  onClick={() => setLinkedWarrantyReceiptId('')}
                  className="text-cyan-700 hover:text-slate-900"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <span className="text-xs text-slate-600">Pilihan</span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() =>
                navigate('records', { pickReceiptForWarranty: true })
              }
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-cyan-600/60 hover:bg-white active:scale-95 transition-all text-center"
            >
              <div className="w-10 h-10 rounded-full bg-cyan-50 flex items-center justify-center text-cyan-700">
                <ReceiptText className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-slate-900">
                Pilih Resit Sedia Ada
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                navigate('scanner', { fromWarrantyFlow: true })
              }
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-pink-500/60 hover:bg-white active:scale-95 transition-all text-center"
            >
              <div className="w-10 h-10 rounded-full bg-pink-50 flex items-center justify-center text-pink-600">
                <ScanLine className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-slate-900">
                Imbas Resit Baharu
              </span>
            </button>
          </div>
        </section>

        {/* Butiran Produk */}
        <section className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 space-y-4">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Butiran Produk
          </h2>

          <div className="space-y-1.5">
            <label
              htmlFor="product-name"
              className="block text-xs font-semibold text-slate-600"
            >
              Nama Produk
            </label>
            <input
              id="product-name"
              type="text"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="Contoh: Apple AirPods Pro (Gen 2)"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-cyan-700"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="store-name"
              className="block text-xs font-semibold text-slate-600"
            >
              Nama Kedai
            </label>
            <div className="relative flex items-center">
              <Store className="w-4 h-4 absolute left-3.5 text-slate-500 pointer-events-none" />
              <input
                id="store-name"
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="Contoh: Switch"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-cyan-700"
              />
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-600">
              Kategori
            </span>
            <div className="flex flex-wrap gap-2" id="category-chips">
              {WARRANTY_CATEGORIES.map((cat) => {
                const isActive = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`chip-btn px-4 py-2 rounded-lg text-xs font-semibold border transition-all active:scale-95 ${
                      isActive
                        ? 'border-cyan-600 bg-cyan-50 text-cyan-800'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Tempoh Waranti */}
        <section className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 space-y-4">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Tempoh Waranti
          </h2>

          <div className="space-y-1.5">
            <label
              htmlFor="purchase-date"
              className="block text-xs font-semibold text-slate-600"
            >
              Tarikh Pembelian
            </label>
            <div className="relative flex items-center">
              <Calendar className="w-4 h-4 absolute left-3.5 text-cyan-700 pointer-events-none" />
              <input
                id="purchase-date"
                type="date"
                value={purchaseDateISO}
                onChange={(e) => setPurchaseDateISO(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 tabular-nums focus:outline-none focus:border-cyan-700"
              />
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-slate-600">
              Tempoh Waranti
            </span>
            <div className="grid grid-cols-4 gap-2" id="duration-chips">
              {DURATIONS.map((d) => {
                const isActive = durationLabel === d.label;
                return (
                  <button
                    key={d.label}
                    type="button"
                    onClick={() => setDurationLabel(d.label)}
                    className={`duration-btn py-2 px-2 rounded-lg text-xs font-semibold border transition-all active:scale-95 text-center whitespace-nowrap ${
                      isActive
                        ? 'border-cyan-600 bg-cyan-50 text-cyan-800'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {d.label}
                  </button>
                );
              })}
            </div>
          </div>

          {durationLabel === 'Tersuai' && (
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-600">
                Pilih Tarikh Tamat Waranti
              </label>
              <input
                type="date"
                value={customExpiryISO}
                onChange={(e) => setCustomExpiryISO(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-900 tabular-nums focus:outline-none focus:border-cyan-700"
              />
            </div>
          )}

          <div className="flex items-center justify-between bg-cyan-50/70 border border-cyan-600/35 rounded-xl px-4 py-3">
            <div className="flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 text-cyan-700" />
              <span className="text-xs text-slate-700">
                Tarikh Tamat Waranti
              </span>
            </div>
            <span
              id="expiry-date-display"
              className="font-display text-base font-bold text-cyan-800 tabular-nums"
            >
              {formatDateLongMS(expiryDateISO)}
            </span>
          </div>

          {isExpiredPreview && (
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
              <div className="flex items-center gap-2 text-xs">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  Tarikh tamat ini sudah lepas (<strong>Tamat Tempoh</strong>).
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  const today = getLocalTodayISO();
                  setPurchaseDateISO(today);
                  if (durationLabel === 'Tersuai') {
                    setCustomExpiryISO(addMonthsToISO(today, 12));
                  }
                }}
                className="px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-xs font-semibold text-amber-900 hover:bg-amber-100"
              >
                Guna Tarikh Hari Ini
              </button>
            </div>
          )}
        </section>

        {/* Peringatan Automatik */}
        <section className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-900">
              Peringatan Automatik
            </h2>
            <p className="text-xs text-slate-600">
              Hantar notifikasi 30 hari sebelum waranti tamat
            </p>
          </div>
          <button
            id="reminder-toggle"
            type="button"
            role="switch"
            aria-checked={autoReminder}
            onClick={() => setAutoReminder((v) => !v)}
            className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
              autoReminder ? 'bg-cyan-600' : 'bg-slate-300'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow transition ${
                autoReminder ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </section>

        {/* Actions */}
        <section className="pt-1 space-y-3">
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#ff4799] to-[#0891b2] text-white text-sm font-semibold flex items-center justify-center gap-2 neon-pink-glow hover:opacity-95 active:scale-95 transition-all disabled:opacity-60"
          >
            <Check className="w-5 h-5" />
            <span>{saving ? 'Menyimpan...' : 'Simpan Waranti'}</span>
          </button>

          <div className="text-center">
            <button
              type="button"
              onClick={() => {
                setLinkedWarrantyReceiptId('');
                navigate('warranties');
              }}
              className="text-sm font-semibold text-slate-600 hover:text-slate-900 py-2 px-4 transition-colors"
            >
              Batal
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
