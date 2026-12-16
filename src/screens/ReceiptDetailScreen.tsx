import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  FileEdit,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ReceiptCategory } from '../types';
import { formatCurrency, formatDateLongMS } from '../utils/format';

const CATEGORIES: ReceiptCategory[] = [
  'Makanan',
  'Pengangkutan',
  'Barang Dapur',
  'Lain-lain',
];

export function ReceiptDetailScreen() {
  const {
    selectedReceipt,
    profile,
    navigate,
    updateReceipt,
    deleteReceipt,
  } = useApp();

  const [isEditing, setIsEditing] = useState(false);
  const [editMerchant, setEditMerchant] = useState(
    selectedReceipt?.merchant || ''
  );
  const [editAmount, setEditAmount] = useState(
    selectedReceipt ? selectedReceipt.amount.toFixed(2) : '0.00'
  );
  const [editCategory, setEditCategory] = useState<ReceiptCategory>(
    selectedReceipt?.category || 'Makanan'
  );
  const [editPayment, setEditPayment] = useState(
    selectedReceipt?.paymentMethod || 'TNG eWallet'
  );
  const [editNotes, setEditNotes] = useState(selectedReceipt?.notes || '');

  if (!selectedReceipt) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 gap-4">
        <p className="text-base font-semibold text-[#e6dff7]">
          Tiada resit dipilih
        </p>
        <button
          type="button"
          onClick={() => navigate('records')}
          className="px-5 py-2.5 rounded-lg bg-[#00dbe9]/15 border border-[#00dbe9] text-[#00dbe9] text-sm font-semibold"
        >
          Kembali ke Rekod
        </button>
      </div>
    );
  }

  const openEditor = () => {
    setEditMerchant(selectedReceipt.merchant);
    setEditAmount(selectedReceipt.amount.toFixed(2));
    setEditCategory(selectedReceipt.category);
    setEditPayment(selectedReceipt.paymentMethod);
    setEditNotes(selectedReceipt.notes);
    setIsEditing(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(editAmount.replace(/[^0-9.]/g, '')) || 0;
    await updateReceipt(selectedReceipt.id, {
      merchant: editMerchant.trim() || selectedReceipt.merchant,
      amount: numericAmount,
      category: editCategory,
      paymentMethod: editPayment.trim() || 'TNG eWallet',
      notes: editNotes.trim(),
    });
    setIsEditing(false);
  };

  const handleDelete = async () => {
    await deleteReceipt(selectedReceipt.id);
    navigate('records');
  };

  const itemsSubtotal =
    selectedReceipt.items.length > 0
      ? selectedReceipt.items.reduce((sum, i) => sum + Number(i.price || 0), 0)
      : selectedReceipt.amount - selectedReceipt.sst;

  return (
    <div className="min-h-screen pb-14 relative">
      {/* Top App Bar */}
      <header className="sticky top-0 z-40 w-full bg-[#211d2e]/85 backdrop-blur-md shadow-lg shadow-[#0f0c1c]/50">
        <div className="max-w-3xl mx-auto flex justify-between items-center px-5 py-2.5">
          <button
            type="button"
            aria-label="Kembali"
            onClick={() => navigate('records')}
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#e6dff7] hover:bg-[#2b2839] active:scale-95 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display text-lg font-bold tracking-tight text-[#e6dff7]">
            Butiran Resit
          </h1>
          <button
            type="button"
            aria-label="Edit Resit"
            onClick={openEditor}
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#00dbe9] hover:bg-[#2b2839] active:scale-95 transition-all"
          >
            <Pencil className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-5 pt-6 flex flex-col gap-5">
        {isEditing ? (
          <form
            onSubmit={handleSaveEdit}
            className="bg-[#211d2e]/85 backdrop-blur-xl rounded-2xl p-5 border border-[#00dbe9]/50 space-y-4 neon-cyan-glow"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#00dbe9]">
                Sunting Butiran Resit
              </h2>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="p-1.5 rounded-lg text-[#e2bdc7] hover:text-[#e6dff7]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#e2bdc7]">
                  Nama Kedai
                </label>
                <input
                  type="text"
                  value={editMerchant}
                  onChange={(e) => setEditMerchant(e.target.value)}
                  required
                  className="w-full rounded-lg bg-[#0f0c1c]/80 border border-[#5a3f48]/50 px-3.5 py-2.5 text-sm text-[#e6dff7] focus:outline-none focus:border-[#00dbe9]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#e2bdc7]">
                  Jumlah (RM)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  required
                  className="w-full rounded-lg bg-[#0f0c1c]/80 border border-[#5a3f48]/50 px-3.5 py-2.5 text-sm text-[#e6dff7] tabular-nums focus:outline-none focus:border-[#00dbe9]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-[#e2bdc7]">
                Kategori
              </span>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setEditCategory(cat)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-all ${
                      editCategory === cat
                        ? 'border-[#00dbe9] bg-[#00dbe9]/15 text-[#00dbe9]'
                        : 'border-[#5a3f48]/40 bg-[#1c192a] text-[#e2bdc7]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#e2bdc7]">
                  Kaedah Bayaran
                </label>
                <input
                  type="text"
                  value={editPayment}
                  onChange={(e) => setEditPayment(e.target.value)}
                  className="w-full rounded-lg bg-[#0f0c1c]/80 border border-[#5a3f48]/50 px-3.5 py-2.5 text-sm text-[#e6dff7] focus:outline-none focus:border-[#00dbe9]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#e2bdc7]">
                  Nota
                </label>
                <input
                  type="text"
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full rounded-lg bg-[#0f0c1c]/80 border border-[#5a3f48]/50 px-3.5 py-2.5 text-sm text-[#e6dff7] focus:outline-none focus:border-[#00dbe9]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2.5 rounded-lg border border-[#5a3f48] text-xs font-semibold text-[#e2bdc7] hover:text-[#e6dff7]"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#00dbe9] text-[#00363a] text-xs font-bold hover:brightness-110 active:scale-95 transition-all"
              >
                <Check className="w-4 h-4" />
                Simpan Perubahan
              </button>
            </div>
          </form>
        ) : null}

        {/* Main Summary Card */}
        <section className="bg-[#211d2e]/80 backdrop-blur-xl rounded-2xl p-5 border border-[#5a3f48]/35 shadow-xl shadow-[#0f0c1c]/40">
          <div className="flex items-start gap-4">
            {/* Receipt Thumbnail Preview */}
            <button
              type="button"
              onClick={() => navigate('receipt-image')}
              className="relative shrink-0 w-24 h-32 rounded-xl overflow-hidden border-2 border-[#00dbe9] neon-cyan-glow bg-[#0f0c1c] cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00dbe9]"
              aria-label="Lihat gambar resit skrin penuh"
            >
              <img
                src={selectedReceipt.imageUrl}
                alt={`Gambar resit ${selectedReceipt.merchant}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0f0c1c]/70 via-transparent to-transparent pointer-events-none" />
              <span className="absolute bottom-1.5 inset-x-1 text-[10px] font-semibold text-[#7df4ff] text-center">
                Ketik untuk zum
              </span>
            </button>

            {/* Store Info & Total */}
            <div className="flex-1 min-w-0 flex flex-col justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-[#e6dff7] truncate">
                  {selectedReceipt.merchant}
                </h2>
                <div className="flex items-center gap-2 text-xs text-[#e2bdc7] mt-1 tabular-nums">
                  <span className="text-[#00dbe9] font-semibold">
                    {selectedReceipt.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{formatDateLongMS(selectedReceipt.dateISO)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedReceipt.time}</span>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-[#5a3f48]/30 flex items-baseline justify-between gap-2">
                <span className="text-xs font-medium text-[#e2bdc7]">Jumlah</span>
                <span className="font-display text-2xl md:text-3xl font-bold text-[#00dbe9] tabular-nums">
                  {formatCurrency(selectedReceipt.amount, profile.currency)}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Item List Card */}
        <section className="bg-[#211d2e]/80 backdrop-blur-xl rounded-2xl p-5 border border-[#5a3f48]/35 shadow-xl shadow-[#0f0c1c]/40">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-base font-semibold text-[#e6dff7]">
              Senarai Item
            </h3>
            <span className="text-xs font-medium text-[#e2bdc7] tabular-nums">
              {selectedReceipt.items.length} item
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {selectedReceipt.items.map((item, idx) => (
              <div
                key={`${item.name}-${idx}`}
                className="flex items-center justify-between gap-4 py-1"
              >
                <span className="text-sm text-[#e6dff7]">{item.name}</span>
                <span className="text-sm font-medium text-[#e6dff7] shrink-0 tabular-nums">
                  {formatCurrency(item.price, profile.currency)}
                </span>
              </div>
            ))}
          </div>

          <div className="my-4 border-t border-[#5a3f48]/30" />

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#e2bdc7]">Subjumlah</span>
              <span className="text-xs text-[#e6dff7] tabular-nums">
                {formatCurrency(itemsSubtotal, profile.currency)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#e2bdc7]">
                Caj SST ({selectedReceipt.sst > 0 ? '6%' : '0%'})
              </span>
              <span className="text-xs text-[#e6dff7] tabular-nums">
                {formatCurrency(selectedReceipt.sst, profile.currency)}
              </span>
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-sm font-semibold text-[#e6dff7]">
                Jumlah Dibayar
              </span>
              <span className="font-display text-lg font-bold text-[#00dbe9] tabular-nums">
                {formatCurrency(selectedReceipt.amount, profile.currency)}
              </span>
            </div>
          </div>
        </section>

        {/* Additional Info Card */}
        <section className="bg-[#211d2e]/80 backdrop-blur-xl rounded-2xl p-5 border border-[#5a3f48]/35 shadow-xl shadow-[#0f0c1c]/40 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs text-[#e2bdc7]">Kaedah Bayaran</span>
            <span className="text-sm font-medium text-[#e6dff7]">
              {selectedReceipt.paymentMethod}
            </span>
          </div>
          <div className="border-t border-[#5a3f48]/25" />
          <div className="flex items-start justify-between gap-4">
            <span className="text-xs text-[#e2bdc7] shrink-0">Nota</span>
            <span className="text-sm text-[#e6dff7] text-right">
              {selectedReceipt.notes || 'Tiada nota tambahan'}
            </span>
          </div>
        </section>

        {/* Bottom Action Buttons */}
        <section className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={openEditor}
            className="w-full py-3 px-4 rounded-xl bg-[#211d2e]/90 border border-[#00dbe9] neon-cyan-glow text-[#00dbe9] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#00dbe9]/10 active:scale-95 transition-all"
          >
            <FileEdit className="w-4 h-4" />
            <span>Edit Resit</span>
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#ff4799] to-[#c55002] neon-pink-glow text-[#fffbff] text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-95 active:scale-95 transition-all"
          >
            <Trash2 className="w-4 h-4" />
            <span>Padam Rekod</span>
          </button>
        </section>
      </main>
    </div>
  );
}
