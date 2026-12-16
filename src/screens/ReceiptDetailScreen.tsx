import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  FileEdit,
  ImagePlus,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ReceiptCategory } from '../types';
import { formatCurrency, formatDateLongMS } from '../utils/format';
import { getLocalReceiptImage } from '../utils/image';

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
    goBack,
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
  const [editDateISO, setEditDateISO] = useState(
    selectedReceipt?.dateISO || ''
  );
  const [editCategory, setEditCategory] = useState<ReceiptCategory>(
    selectedReceipt?.category || 'Makanan'
  );
  const [editPayment, setEditPayment] = useState(
    selectedReceipt?.paymentMethod || 'TNG eWallet'
  );
  const [editNotes, setEditNotes] = useState(selectedReceipt?.notes || '');
  const [editImageUrl, setEditImageUrl] = useState(
    selectedReceipt?.imageUrl || ''
  );
  const [localHighResUrl, setLocalHighResUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    setLocalHighResUrl(null);
    if (!selectedReceipt?.id) return;
    getLocalReceiptImage(selectedReceipt.id).then((cached) => {
      if (active && cached) setLocalHighResUrl(cached);
    });
    return () => {
      active = false;
    };
  }, [selectedReceipt?.id, selectedReceipt?.imageUrl]);

  if (!selectedReceipt) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 gap-4">
        <p className="text-base font-semibold text-slate-900">
          Tiada resit dipilih
        </p>
        <button
          type="button"
          onClick={() => navigate('records')}
          className="px-5 py-2.5 rounded-lg bg-cyan-50 border border-cyan-600 text-cyan-800 text-sm font-semibold"
        >
          Kembali ke Rekod
        </button>
      </div>
    );
  }

  const displayImageUrl = localHighResUrl || selectedReceipt.imageUrl;

  const openEditor = () => {
    setEditMerchant(selectedReceipt.merchant);
    setEditAmount(selectedReceipt.amount.toFixed(2));
    setEditDateISO(selectedReceipt.dateISO);
    setEditCategory(selectedReceipt.category);
    setEditPayment(selectedReceipt.paymentMethod);
    setEditNotes(selectedReceipt.notes);
    setEditImageUrl(displayImageUrl);
    setIsEditing(true);
  };

  const handleImageReplace = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setEditImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = parseFloat(editAmount.replace(/[^0-9.]/g, '')) || 0;
    await updateReceipt(selectedReceipt.id, {
      merchant: editMerchant.trim() || selectedReceipt.merchant,
      amount: numericAmount,
      dateISO: /^\d{4}-\d{2}-\d{2}$/.test(editDateISO)
        ? editDateISO
        : selectedReceipt.dateISO,
      category: editCategory,
      paymentMethod: editPayment.trim() || 'TNG eWallet',
      notes: editNotes.trim(),
      ...(editImageUrl !== displayImageUrl ? { imageUrl: editImageUrl } : {}),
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
      <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-3xl mx-auto flex justify-between items-center px-5 py-2.5">
          <button
            type="button"
            aria-label="Kembali"
            onClick={() => goBack('records')}
            className="w-11 h-11 rounded-full flex items-center justify-center text-slate-800 hover:bg-slate-100 active:scale-95 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display text-lg font-bold tracking-tight text-slate-900">
            Butiran Resit
          </h1>
          <button
            type="button"
            aria-label="Edit Resit"
            onClick={openEditor}
            className="w-11 h-11 rounded-full flex items-center justify-center text-cyan-700 hover:bg-slate-100 active:scale-95 transition-all"
          >
            <Pencil className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-5 pt-6 flex flex-col gap-5">
        {isEditing ? (
          <form
            onSubmit={handleSaveEdit}
            className="bg-white rounded-2xl p-5 border border-cyan-600/50 shadow-md space-y-4 neon-cyan-glow"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-cyan-800">
                Sunting Butiran Resit
              </h2>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-600">
                  Nama Kedai
                </label>
                <input
                  type="text"
                  value={editMerchant}
                  onChange={(e) => setEditMerchant(e.target.value)}
                  required
                  className="w-full rounded-lg bg-slate-50 border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-cyan-700"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-600">
                  Jumlah (RM)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  required
                  className="w-full rounded-lg bg-slate-50 border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:outline-none focus:border-cyan-700"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-600">
                  Tarikh
                </label>
                <input
                  type="date"
                  value={editDateISO}
                  onChange={(e) => setEditDateISO(e.target.value)}
                  required
                  className="w-full rounded-lg bg-slate-50 border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:outline-none focus:border-cyan-700"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-semibold text-slate-600">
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
                        ? 'border-cyan-600 bg-cyan-50 text-cyan-800'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-600">
                  Kaedah Bayaran
                </label>
                <input
                  type="text"
                  value={editPayment}
                  onChange={(e) => setEditPayment(e.target.value)}
                  className="w-full rounded-lg bg-slate-50 border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-cyan-700"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-600">
                  Nota
                </label>
                <input
                  type="text"
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  className="w-full rounded-lg bg-slate-50 border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-cyan-700"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleImageReplace}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-300 text-xs font-semibold text-slate-700 hover:border-cyan-700 hover:text-cyan-800"
                >
                  <ImagePlus className="w-4 h-4" />
                  <span>Tukar Gambar Resit</span>
                </button>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-cyan-700 text-white text-xs font-bold hover:bg-cyan-800 active:scale-95 transition-all"
                >
                  <Check className="w-4 h-4" />
                  Simpan Perubahan
                </button>
              </div>
            </div>
          </form>
        ) : null}

        {/* Main Summary Card */}
        <section className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-start gap-4">
            {/* Receipt Thumbnail Preview */}
            <button
              type="button"
              onClick={() => navigate('receipt-image')}
              className="relative shrink-0 w-24 h-32 rounded-xl overflow-hidden border-2 border-cyan-600 neon-cyan-glow bg-slate-100 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-700"
              aria-label="Lihat gambar resit skrin penuh"
            >
              <img
                src={displayImageUrl}
                alt={`Gambar resit ${selectedReceipt.merchant}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/65 via-transparent to-transparent pointer-events-none" />
              <span className="absolute bottom-1.5 inset-x-1 text-[10px] font-semibold text-white text-center">
                Ketik untuk zum
              </span>
            </button>

            {/* Store Info & Total */}
            <div className="flex-1 min-w-0 flex flex-col justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 truncate">
                  {selectedReceipt.merchant}
                </h2>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mt-1 tabular-nums">
                  <span className="text-cyan-700 font-semibold">
                    {selectedReceipt.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{formatDateLongMS(selectedReceipt.dateISO)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedReceipt.time}</span>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-200 flex items-baseline justify-between gap-2">
                <span className="text-xs font-medium text-slate-600">Jumlah</span>
                <span className="font-display text-2xl md:text-3xl font-bold text-cyan-800 tabular-nums">
                  {formatCurrency(selectedReceipt.amount, profile.currency)}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Item List Card */}
        <section className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Senarai Item
            </h3>
            <span className="text-xs font-medium text-slate-600 tabular-nums">
              {selectedReceipt.items.length} item
            </span>
          </div>

          <div className="flex flex-col gap-2.5">
            {selectedReceipt.items.map((item, idx) => (
              <div
                key={`${item.name}-${idx}`}
                className="flex items-center justify-between gap-4 py-1"
              >
                <span className="text-sm text-slate-800">{item.name}</span>
                <span className="text-sm font-medium text-slate-900 shrink-0 tabular-nums">
                  {formatCurrency(item.price, profile.currency)}
                </span>
              </div>
            ))}
          </div>

          <div className="my-4 border-t border-slate-200" />

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-600">Subjumlah</span>
              <span className="text-xs text-slate-900 tabular-nums">
                {formatCurrency(itemsSubtotal, profile.currency)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-600">
                Caj SST ({selectedReceipt.sst > 0 ? '6%' : '0%'})
              </span>
              <span className="text-xs text-slate-900 tabular-nums">
                {formatCurrency(selectedReceipt.sst, profile.currency)}
              </span>
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-sm font-semibold text-slate-900">
                Jumlah Dibayar
              </span>
              <span className="font-display text-lg font-bold text-cyan-800 tabular-nums">
                {formatCurrency(selectedReceipt.amount, profile.currency)}
              </span>
            </div>
          </div>
        </section>

        {/* Additional Info Card */}
        <section className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <span className="text-xs text-slate-600">Kaedah Bayaran</span>
            <span className="text-sm font-medium text-slate-900">
              {selectedReceipt.paymentMethod}
            </span>
          </div>
          <div className="border-t border-slate-200" />
          <div className="flex items-start justify-between gap-4">
            <span className="text-xs text-slate-600 shrink-0">Nota</span>
            <span className="text-sm text-slate-900 text-right">
              {selectedReceipt.notes || 'Tiada nota tambahan'}
            </span>
          </div>
        </section>

        {/* Bottom Action Buttons */}
        <section className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={openEditor}
            className="w-full py-3 px-4 rounded-xl bg-white border border-cyan-600 neon-cyan-glow text-cyan-800 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-cyan-50 active:scale-95 transition-all"
          >
            <FileEdit className="w-4 h-4" />
            <span>Edit Resit</span>
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#ff4799] to-[#c55002] neon-pink-glow text-white text-sm font-semibold flex items-center justify-center gap-2 hover:opacity-95 active:scale-95 transition-all"
          >
            <Trash2 className="w-4 h-4" />
            <span>Padam Rekod</span>
          </button>
        </section>
      </main>
    </div>
  );
}
