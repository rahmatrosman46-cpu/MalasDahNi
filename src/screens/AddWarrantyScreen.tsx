import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CalendarCheck,
  Check,
  ReceiptText,
  ScanLine,
  Store,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WarrantyCategory } from '../types';
import { addMonthsToISO, formatDateLongMS } from '../utils/format';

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

  const [productName, setProductName] = useState(
    linkedReceipt?.items[0]?.name || 'Apple AirPods Pro (Gen 2)'
  );
  const [storeName, setStoreName] = useState(
    linkedReceipt?.merchant || 'Switch'
  );
  const [category, setCategory] = useState<WarrantyCategory>('Elektronik');
  const [purchaseDateISO, setPurchaseDateISO] = useState(
    linkedReceipt?.dateISO || '2026-01-15'
  );
  const [durationLabel, setDurationLabel] = useState('1 Tahun');
  const [customExpiryISO, setCustomExpiryISO] = useState('2027-01-15');
  const [autoReminder, setAutoReminder] = useState(true);
  const [saving, setSaving] = useState(false);

  const expiryDateISO = useMemo(() => {
    const found = DURATIONS.find((d) => d.label === durationLabel);
    if (!found || found.months === 0) return customExpiryISO;
    return addMonthsToISO(purchaseDateISO, found.months);
  }, [durationLabel, purchaseDateISO, customExpiryISO]);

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
        linkedReceiptId: linkedWarrantyReceiptId || receipts[0]?.id || '',
        autoReminder,
      });
      setLinkedWarrantyReceiptId('');
      navigate('warranties');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f1321] text-[#dfe1f6] relative pb-12">
      {/* TopAppBar */}
      <header className="sticky top-0 z-40 w-full bg-[#1b1f2e]/85 backdrop-blur-md border-b border-[#5b3f46]/25">
        <div className="max-w-xl mx-auto flex justify-between items-center px-5 py-2.5">
          <button
            type="button"
            aria-label="Kembali"
            onClick={() => navigate('warranties')}
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#dfe1f6] hover:bg-[#252939] active:scale-95 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display text-lg font-bold text-[#dfe1f6] tracking-tight text-center">
            Tambah Waranti Baharu
          </h1>
          <div className="w-11 h-11" />
        </div>
      </header>

      <main className="relative z-10 max-w-xl mx-auto px-5 pt-6 space-y-6">
        {/* Pautan Resit (Pilihan) */}
        <section className="bg-[#1b1f2e]/85 backdrop-blur-xl border border-[#5b3f46]/35 rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-base font-semibold text-[#dfe1f6]">
              Pautan Resit
            </h2>
            <span className="text-xs text-[#e3bdc5]">
              {linkedReceipt ? `Dipautkan: ${linkedReceipt.merchant}` : 'Pilihan'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() =>
                navigate('records', { pickReceiptForWarranty: true })
              }
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-[#171b2a] border border-[#5b3f46]/40 hover:border-[#00dfc6]/60 hover:bg-[#252939] active:scale-95 transition-all text-center"
            >
              <div className="w-10 h-10 rounded-full bg-[#252939] flex items-center justify-center text-[#00dfc6]">
                <ReceiptText className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-[#dfe1f6]">
                Pilih Resit Sedia Ada
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                navigate('scanner', { fromWarrantyFlow: true })
              }
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-xl bg-[#171b2a] border border-[#5b3f46]/40 hover:border-[#ff4a8e]/60 hover:bg-[#252939] active:scale-95 transition-all text-center"
            >
              <div className="w-10 h-10 rounded-full bg-[#252939] flex items-center justify-center text-[#ff4a8e]">
                <ScanLine className="w-5 h-5" />
              </div>
              <span className="text-xs font-semibold text-[#dfe1f6]">
                Imbas Resit Baharu
              </span>
            </button>
          </div>
        </section>

        {/* Butiran Produk */}
        <section className="bg-[#1b1f2e]/85 backdrop-blur-xl border border-[#5b3f46]/35 rounded-2xl p-4 space-y-4">
          <h2 className="font-display text-base font-semibold text-[#dfe1f6]">
            Butiran Produk
          </h2>

          <div className="space-y-1.5">
            <label
              htmlFor="product-name"
              className="block text-xs font-semibold text-[#e3bdc5]"
            >
              Nama Produk
            </label>
            <input
              id="product-name"
              type="text"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="Contoh: Apple AirPods Pro (Gen 2)"
              className="w-full bg-[#090e1c]/90 border border-[#5b3f46]/45 rounded-xl px-4 py-2.5 text-sm text-[#dfe1f6] focus:outline-none focus:border-[#00dfc6]"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="store-name"
              className="block text-xs font-semibold text-[#e3bdc5]"
            >
              Nama Kedai
            </label>
            <div className="relative flex items-center">
              <Store className="w-4 h-4 absolute left-3.5 text-[#e3bdc5] pointer-events-none" />
              <input
                id="store-name"
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="Contoh: Switch"
                className="w-full bg-[#090e1c]/90 border border-[#5b3f46]/45 rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#dfe1f6] focus:outline-none focus:border-[#00dfc6]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#e3bdc5]">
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
                        ? 'border-[#00dfc6] bg-[#00dfc6]/15 text-[#00dfc6]'
                        : 'border-[#5b3f46]/40 bg-[#090e1c]/80 text-[#e3bdc5] hover:text-[#dfe1f6]'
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
        <section className="bg-[#1b1f2e]/85 backdrop-blur-xl border border-[#5b3f46]/35 rounded-2xl p-4 space-y-4">
          <h2 className="font-display text-base font-semibold text-[#dfe1f6]">
            Tempoh Waranti
          </h2>

          <div className="space-y-1.5">
            <label
              htmlFor="purchase-date"
              className="block text-xs font-semibold text-[#e3bdc5]"
            >
              Tarikh Pembelian
            </label>
            <div className="relative flex items-center">
              <Calendar className="w-4 h-4 absolute left-3.5 text-[#00dfc6] pointer-events-none" />
              <input
                id="purchase-date"
                type="date"
                value={purchaseDateISO}
                onChange={(e) => setPurchaseDateISO(e.target.value)}
                className="w-full bg-[#090e1c]/90 border border-[#5b3f46]/45 rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#dfe1f6] tabular-nums focus:outline-none focus:border-[#00dfc6]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#e3bdc5]">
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
                        ? 'border-[#00dfc6] bg-[#00dfc6]/15 text-[#00dfc6]'
                        : 'border-[#5b3f46]/40 bg-[#090e1c]/80 text-[#e3bdc5] hover:text-[#dfe1f6]'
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
              <label className="block text-xs font-semibold text-[#e3bdc5]">
                Pilih Tarikh Tamat Waranti
              </label>
              <input
                type="date"
                value={customExpiryISO}
                onChange={(e) => setCustomExpiryISO(e.target.value)}
                className="w-full bg-[#090e1c]/90 border border-[#5b3f46]/45 rounded-xl px-4 py-2.5 text-sm text-[#dfe1f6] tabular-nums focus:outline-none focus:border-[#00dfc6]"
              />
            </div>
          )}

          <div className="flex items-center justify-between bg-[#090e1c]/90 border border-[#00dfc6]/40 rounded-xl px-4 py-3">
            <div className="flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 text-[#00dfc6]" />
              <span className="text-xs text-[#e3bdc5]">
                Tarikh Tamat Waranti
              </span>
            </div>
            <span
              id="expiry-date-display"
              className="font-display text-base font-bold text-[#00dfc6] tabular-nums"
            >
              {formatDateLongMS(expiryDateISO)}
            </span>
          </div>
        </section>

        {/* Peringatan Automatik */}
        <section className="bg-[#1b1f2e]/85 backdrop-blur-xl border border-[#5b3f46]/35 rounded-2xl p-4 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-sm font-semibold text-[#dfe1f6]">
              Peringatan Automatik
            </h2>
            <p className="text-xs text-[#e3bdc5]">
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
              autoReminder ? 'bg-[#00dfc6]' : 'bg-[#303444]'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-[#0f1321] shadow transition ${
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
            className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#ff4a8e] to-[#00a391] text-[#fffbff] text-sm font-semibold flex items-center justify-center gap-2 neon-pink-glow hover:opacity-95 active:scale-95 transition-all disabled:opacity-60"
          >
            <Check className="w-5 h-5" />
            <span>{saving ? 'Menyimpan...' : 'Simpan Waranti'}</span>
          </button>

          <div className="text-center">
            <button
              type="button"
              onClick={() => navigate('warranties')}
              className="text-sm font-semibold text-[#e3bdc5] hover:text-[#dfe1f6] py-2 px-4 transition-colors"
            >
              Batal
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
