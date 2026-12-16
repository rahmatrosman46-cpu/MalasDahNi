import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Plus,
  ScanSearch,
  Store,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ReceiptCategory, ReceiptItem } from '../types';
import { getLocalTodayISO } from '../utils/format';

const CATEGORIES: ReceiptCategory[] = [
  'Makanan',
  'Pengangkutan',
  'Barang Dapur',
  'Lain-lain',
];

export function ReviewSaveScreen() {
  const {
    user,
    profile,
    scannedDraft,
    addReceipt,
    navigate,
    warrantyReturnFlow,
    setWarrantyReturnFlow,
    setLinkedWarrantyReceiptId,
  } = useApp();

  const [merchant, setMerchant] = useState(scannedDraft.merchant);
  const [amount, setAmount] = useState(
    scannedDraft.amount > 0 ? scannedDraft.amount.toFixed(2) : ''
  );
  const [dateISO, setDateISO] = useState(scannedDraft.dateISO);
  const [category, setCategory] = useState<ReceiptCategory>(
    scannedDraft.category
  );
  const [paymentMethod, setPaymentMethod] = useState(
    scannedDraft.paymentMethod
  );
  const [notes, setNotes] = useState(scannedDraft.notes);
  const [items, setItems] = useState<ReceiptItem[]>(scannedDraft.items);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const numericAmount =
        parseFloat(amount.replace(/[^0-9.]/g, '')) || 0;
      const saved = await addReceipt({
        merchant: merchant.trim() || 'Kedai',
        amount: numericAmount,
        dateISO: dateISO || (user ? getLocalTodayISO() : '2026-12-16'),
        time: scannedDraft.time || '12:00 PTG',
        category,
        paymentMethod: paymentMethod.trim() || 'TNG eWallet',
        sst: scannedDraft.sst || 0,
        notes: notes.trim(),
        imageUrl: scannedDraft.imageUrl,
        items: items.filter((i) => i.name.trim().length > 0),
      });

      if (warrantyReturnFlow) {
        setLinkedWarrantyReceiptId(saved.id);
        setWarrantyReturnFlow(false);
        navigate('add-warranty');
        return;
      }

      navigate('home', { savedBanner: true });
    } finally {
      setSaving(false);
    }
  };

  const addEmptyItem = () => {
    setItems((prev) => [...prev, { name: '', price: 0 }]);
  };

  return (
    <div className="min-h-screen flex flex-col relative pb-10">
      {/* Top Header */}
      <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="flex items-center justify-between px-5 py-2.5 max-w-2xl mx-auto">
          <button
            type="button"
            aria-label="Kembali"
            onClick={() => navigate('scanner')}
            className="flex items-center justify-center w-11 h-11 rounded-full text-slate-800 hover:bg-slate-100 active:scale-95 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display text-lg font-bold tracking-tight text-slate-900">
            Semak Resit
          </h1>
          <div className="w-11 h-11" />
        </div>
      </header>

      <main className="relative z-10 flex-1 w-full max-w-2xl mx-auto px-5 pt-6 flex flex-col gap-6">
        {/* Top Area: Thumbnail Preview */}
        <section className="flex items-center gap-4 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
          <div className="relative w-20 h-24 shrink-0 rounded-xl overflow-hidden border border-cyan-600/50 shadow-xs bg-slate-100">
            <img
              src={scannedDraft.imageUrl}
              alt={`Pratonton resit ${merchant}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col gap-1 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-700">
              <ScanSearch className="w-4 h-4" />
              {scannedDraft.aiScanned
                ? 'Imbasan AI Berjaya'
                : 'Mod Semakan Manual'}
            </span>
            <p className="font-display text-base font-semibold text-slate-900 truncate">
              Resit {merchant || 'Baharu'}
            </p>
            <p className="text-xs text-slate-600">
              Semak butiran sebelum simpan ke rekod.
            </p>
          </div>
        </section>

        {/* Editable Auto-Filled Form */}
        <form
          id="reviewForm"
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
        >
          {/* Nama Kedai */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="namaKedai"
              className="text-xs font-semibold text-slate-700"
            >
              Nama Kedai
            </label>
            <div className="relative">
              <input
                id="namaKedai"
                type="text"
                required
                value={merchant}
                placeholder="Contoh: Zus Coffee, Mydin, Petronas"
                onChange={(e) => setMerchant(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 pr-10 text-base text-slate-900 placeholder-slate-400 focus:outline-none focus:border-cyan-700 focus:ring-1 focus:ring-cyan-700 transition-all"
              />
              <Store className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* Jumlah & Tarikh Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="jumlah"
                className="text-xs font-semibold text-slate-700"
              >
                Jumlah ({profile.currency})
              </label>
              <input
                id="jumlah"
                type="number"
                step="0.01"
                min="0"
                max="1000000"
                required
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 font-display text-lg font-semibold text-slate-900 placeholder:text-slate-400 tabular-nums focus:outline-none focus:border-cyan-700 focus:ring-1 focus:ring-cyan-700 transition-all"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="tarikh"
                className="text-xs font-semibold text-slate-700"
              >
                Tarikh
              </label>
              <div className="relative">
                <input
                  id="tarikh"
                  type="date"
                  required
                  value={dateISO}
                  onChange={(e) => setDateISO(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-900 tabular-nums focus:outline-none focus:border-cyan-700 focus:ring-1 focus:ring-cyan-700 transition-all"
                />
                <Calendar className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none hidden sm:block" />
              </div>
            </div>
          </div>

          {/* Kategori */}
          <div className="flex flex-col gap-2 pt-1">
            <span className="text-xs font-semibold text-slate-700">
              Kategori
            </span>
            <div className="flex flex-wrap gap-2" id="categoryChips">
              {CATEGORIES.map((cat) => {
                const isActive = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`category-chip px-4 py-2 rounded-lg text-xs font-semibold border transition-all active:scale-95 ${
                      isActive
                        ? 'border-cyan-600 bg-cyan-50 text-cyan-800 neon-cyan-glow'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Kaedah Bayaran & Nota */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="kaedahBayaran"
                className="text-xs font-semibold text-slate-700"
              >
                Kaedah Bayaran
              </label>
              <input
                id="kaedahBayaran"
                type="text"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-cyan-700"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="notaResit"
                className="text-xs font-semibold text-slate-700"
              >
                Nota
              </label>
              <input
                id="notaResit"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Tambah nota ringkas..."
                className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-cyan-700"
              />
            </div>
          </div>

          {/* Itemized list */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">
                Senarai Item ({items.length})
              </span>
              <button
                type="button"
                onClick={addEmptyItem}
                className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:text-cyan-900"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Item
              </button>
            </div>
            {items.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={item.name}
                  placeholder="Nama item"
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((it, i) =>
                        i === idx ? { ...it, name: e.target.value } : it
                      )
                    )
                  }
                  className="flex-1 rounded-lg bg-slate-50 border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-cyan-700"
                />
                <input
                  type="number"
                  step="0.01"
                  value={item.price}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((it, i) =>
                        i === idx
                          ? { ...it, price: parseFloat(e.target.value) || 0 }
                          : it
                      )
                    )
                  }
                  className="w-24 rounded-lg bg-slate-50 border border-slate-300 px-3 py-2 text-xs text-slate-900 tabular-nums focus:outline-none focus:border-cyan-700"
                />
                <button
                  type="button"
                  aria-label="Buang item"
                  onClick={() =>
                    setItems((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="p-2 rounded-lg text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          {/* Bottom CTA */}
          <div className="pt-3 flex flex-col items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#ff4799] to-[#c55002] text-white text-sm font-semibold neon-pink-glow hover:brightness-105 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>{saving ? 'Menyimpan...' : 'Simpan Rekod'}</span>
            </button>

            <a
              href="#imbas-semula"
              onClick={(e) => {
                e.preventDefault();
                navigate('scanner');
              }}
              className="text-xs font-semibold text-slate-600 hover:text-cyan-700 transition-colors py-1"
            >
              Imbas Semula
            </a>
          </div>
        </form>
      </main>
    </div>
  );
}
