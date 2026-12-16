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

const CATEGORIES: ReceiptCategory[] = [
  'Makanan',
  'Pengangkutan',
  'Barang Dapur',
  'Lain-lain',
];

export function ReviewSaveScreen() {
  const {
    scannedDraft,
    addReceipt,
    navigate,
    warrantyReturnFlow,
    setWarrantyReturnFlow,
    setLinkedWarrantyReceiptId,
  } = useApp();

  const [merchant, setMerchant] = useState(scannedDraft.merchant);
  const [amount, setAmount] = useState(scannedDraft.amount.toFixed(2));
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
        dateISO: dateISO || '2026-12-16',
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
      <header className="sticky top-0 z-40 w-full bg-[#211d2e]/85 backdrop-blur-md border-b border-[#5a3f48]/25">
        <div className="flex items-center justify-between px-5 py-2.5 max-w-2xl mx-auto">
          <button
            type="button"
            aria-label="Kembali"
            onClick={() => navigate('scanner')}
            className="flex items-center justify-center w-11 h-11 rounded-full text-[#e6dff7] hover:bg-[#2b2839] active:scale-95 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display text-lg font-bold tracking-tight text-[#e6dff7]">
            Semak Resit
          </h1>
          <div className="w-11 h-11" />
        </div>
      </header>

      <main className="relative z-10 flex-1 w-full max-w-2xl mx-auto px-5 pt-6 flex flex-col gap-6">
        {/* Top Area: Thumbnail Preview */}
        <section className="flex items-center gap-4 bg-[#211d2e]/75 backdrop-blur-xl border border-[#5a3f48]/40 rounded-2xl p-4 shadow-lg">
          <div className="relative w-20 h-24 shrink-0 rounded-xl overflow-hidden border border-[#00dbe9]/60 shadow-[0_0_12px_rgba(0,219,233,0.2)]">
            <img
              src={scannedDraft.imageUrl}
              alt={`Pratonton resit ${merchant}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0f0c1c]/60 via-transparent to-transparent" />
          </div>
          <div className="flex flex-col gap-1 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00dbe9]">
              <ScanSearch className="w-4 h-4" />
              {scannedDraft.aiScanned
                ? 'Imbasan AI Berjaya'
                : 'Mod Semakan Manual'}
            </span>
            <p className="font-display text-base font-semibold text-[#e6dff7] truncate">
              Resit {merchant || 'Baharu'}
            </p>
            <p className="text-xs text-[#e2bdc7]">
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
              className="text-xs font-semibold text-[#e2bdc7]"
            >
              Nama Kedai
            </label>
            <div className="relative">
              <input
                id="namaKedai"
                type="text"
                required
                value={merchant}
                onChange={(e) => setMerchant(e.target.value)}
                className="w-full bg-[#211d2e]/80 backdrop-blur-md border border-[#5a3f48]/50 rounded-xl px-4 py-3 pr-10 text-base text-[#e6dff7] placeholder-[#e2bdc7]/50 focus:outline-none focus:border-[#00dbe9] focus:ring-1 focus:ring-[#00dbe9] transition-all"
              />
              <Store className="w-5 h-5 absolute right-3 top-1/2 -translate-y-1/2 text-[#e2bdc7]/60 pointer-events-none" />
            </div>
          </div>

          {/* Jumlah & Tarikh Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="jumlah"
                className="text-xs font-semibold text-[#e2bdc7]"
              >
                Jumlah (RM)
              </label>
              <input
                id="jumlah"
                type="number"
                step="0.01"
                min="0"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-[#211d2e]/80 backdrop-blur-md border border-[#5a3f48]/50 rounded-xl px-4 py-3 font-display text-lg font-semibold text-[#e6dff7] tabular-nums focus:outline-none focus:border-[#00dbe9] focus:ring-1 focus:ring-[#00dbe9] transition-all"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="tarikh"
                className="text-xs font-semibold text-[#e2bdc7]"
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
                  className="w-full bg-[#211d2e]/80 backdrop-blur-md border border-[#5a3f48]/50 rounded-xl px-4 py-3 text-sm text-[#e6dff7] tabular-nums focus:outline-none focus:border-[#00dbe9] focus:ring-1 focus:ring-[#00dbe9] transition-all"
                />
                <Calendar className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-[#e2bdc7]/60 pointer-events-none hidden sm:block" />
              </div>
            </div>
          </div>

          {/* Kategori */}
          <div className="flex flex-col gap-2 pt-1">
            <span className="text-xs font-semibold text-[#e2bdc7]">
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
                        ? 'border-[#00dbe9] bg-[#00dbe9]/15 text-[#00dbe9] shadow-[0_0_12px_rgba(0,219,233,0.25)]'
                        : 'border-[#5a3f48]/50 bg-[#211d2e]/75 text-[#e2bdc7] hover:bg-[#2b2839] hover:text-[#e6dff7]'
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
                className="text-xs font-semibold text-[#e2bdc7]"
              >
                Kaedah Bayaran
              </label>
              <input
                id="kaedahBayaran"
                type="text"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full bg-[#211d2e]/80 border border-[#5a3f48]/50 rounded-xl px-4 py-2.5 text-sm text-[#e6dff7] focus:outline-none focus:border-[#00dbe9]"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="notaResit"
                className="text-xs font-semibold text-[#e2bdc7]"
              >
                Nota
              </label>
              <input
                id="notaResit"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Tambah nota ringkas..."
                className="w-full bg-[#211d2e]/80 border border-[#5a3f48]/50 rounded-xl px-4 py-2.5 text-sm text-[#e6dff7] focus:outline-none focus:border-[#00dbe9]"
              />
            </div>
          </div>

          {/* Itemized list */}
          <div className="bg-[#211d2e]/65 border border-[#5a3f48]/35 rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#e2bdc7]">
                Senarai Item ({items.length})
              </span>
              <button
                type="button"
                onClick={addEmptyItem}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#00dbe9] hover:text-[#7df4ff]"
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
                  className="flex-1 rounded-lg bg-[#0f0c1c]/80 border border-[#5a3f48]/40 px-3 py-2 text-xs text-[#e6dff7] focus:outline-none focus:border-[#00dbe9]"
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
                  className="w-24 rounded-lg bg-[#0f0c1c]/80 border border-[#5a3f48]/40 px-3 py-2 text-xs text-[#e6dff7] tabular-nums focus:outline-none focus:border-[#00dbe9]"
                />
                <button
                  type="button"
                  aria-label="Buang item"
                  onClick={() =>
                    setItems((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="p-2 rounded-lg text-[#e2bdc7] hover:text-[#ffb4ab]"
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
              className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#ff4799] to-[#c55002] text-[#fffbff] text-sm font-semibold shadow-[0_0_20px_rgba(255,71,153,0.35)] hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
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
              className="text-xs font-semibold text-[#e2bdc7] hover:text-[#00dbe9] transition-colors py-1"
            >
              Imbas Semula
            </a>
          </div>
        </form>
      </main>
    </div>
  );
}
