import React, { useMemo, useState } from 'react';
import { Calendar, Check, ReceiptText, Search, X } from 'lucide-react';
import { BottomNavBar } from '../components/BottomNavBar';
import { CategoryIcon, getCategoryIconBoxStyle } from '../components/CategoryIcon';
import { DesktopTopBar } from '../components/DesktopTopBar';
import { useApp } from '../context/AppContext';
import { ReceiptCategory } from '../types';
import {
  formatCurrency,
  formatDateLongMS,
  formatDateShortMS,
} from '../utils/format';

const CATEGORIES: ('Semua' | ReceiptCategory)[] = [
  'Semua',
  'Makanan',
  'Pengangkutan',
  'Barang Dapur',
  'Lain-lain',
];

export function RecordsScreen() {
  const {
    receipts,
    profile,
    navigate,
    warrantyPickerMode,
    setWarrantyPickerMode,
    setLinkedWarrantyReceiptId,
    goBack,
    showToast,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'Semua' | ReceiptCategory>(
    'Semua'
  );

  const filteredReceipts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return receipts.filter((r) => {
      const catMatch =
        activeCategory === 'Semua' || r.category === activeCategory;
      const queryMatch =
        !q ||
        r.merchant.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.notes.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [receipts, searchQuery, activeCategory]);

  const groupedByDate = useMemo(() => {
    const map = new Map<string, typeof filteredReceipts>();
    for (const r of filteredReceipts) {
      const list = map.get(r.dateISO) || [];
      list.push(r);
      map.set(r.dateISO, list);
    }
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filteredReceipts]);

  const filteredTotal = useMemo(
    () => filteredReceipts.reduce((sum, r) => sum + Number(r.amount || 0), 0),
    [filteredReceipts]
  );

  const handleCardClick = (receiptId: string, merchant: string) => {
    if (warrantyPickerMode) {
      setLinkedWarrantyReceiptId(receiptId);
      setWarrantyPickerMode(false);
      showToast(`Resit ${merchant} dipautkan ke waranti`);
      goBack('add-warranty');
      return;
    }
    navigate('receipt-detail', { receiptId });
  };

  return (
    <div className="min-h-screen pb-28 md:pb-16 relative">
      <DesktopTopBar activeScreen="records" accountAriaLabel="Profil" />

      <main className="relative z-10 max-w-5xl mx-auto px-5 pt-5 space-y-6">
        {warrantyPickerMode && (
          <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-[#00dbe9]/15 border border-[#00dbe9]/50 neon-cyan-glow">
            <div className="flex items-center gap-2.5 text-sm font-medium text-[#e6dff7]">
              <Check className="w-4 h-4 text-[#00dbe9] shrink-0" />
              <span>Pilih satu resit untuk dipautkan pada rekod waranti baharu.</span>
            </div>
            <button
              type="button"
              onClick={() => {
                setWarrantyPickerMode(false);
                goBack('add-warranty');
              }}
              className="p-1.5 rounded-lg text-[#e2bdc7] hover:text-[#e6dff7] hover:bg-[#2b2839]"
              aria-label="Batal pilih resit"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Summary & Search */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display text-2xl font-bold text-[#e6dff7]">
              Rekod Perbelanjaan
            </h1>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#e6dff7]">
              <Calendar className="w-4 h-4 text-[#00dbe9]" />
              <span>Disember 2026</span>
              <span aria-hidden="true">·</span>
              <span className="text-[#00dbe9] tabular-nums">
                {formatCurrency(filteredTotal, profile.currency)}
              </span>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#e2bdc7] pointer-events-none" />
            <input
              id="searchInput"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kedai atau kategori..."
              className="w-full pl-11 pr-10 py-3 rounded-xl bg-[#211d2e]/80 backdrop-blur-xl border border-[#5a3f48]/40 text-sm text-[#e6dff7] placeholder:text-[#e2bdc7]/65 focus:outline-none focus:border-[#00dbe9] focus:ring-1 focus:ring-[#00dbe9] transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Kosongkan carian"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#e2bdc7] hover:text-[#e6dff7] p-1"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Category Filter Controls */}
          <div
            id="categoryFilters"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
          >
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`category-pill shrink-0 px-4 py-2 rounded-lg text-xs font-semibold border transition-all duration-200 active:scale-95 whitespace-nowrap ${
                    isActive
                      ? 'bg-[#00dbe9]/15 text-[#00dbe9] border-[#00dbe9] neon-cyan-glow'
                      : 'bg-[#211d2e]/75 text-[#e2bdc7] border-[#5a3f48]/35 hover:border-[#00dbe9]/50 hover:text-[#e6dff7]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </section>

        {/* Grouped Receipt List */}
        <section className="space-y-5" id="receiptList">
          {groupedByDate.length === 0 ? (
            <div
              id="emptyState"
              className="bg-[#211d2e]/65 backdrop-blur-xl border border-[#5a3f48]/30 rounded-2xl p-10 text-center space-y-2.5"
            >
              <ReceiptText className="w-10 h-10 text-[#e2bdc7] mx-auto opacity-80" />
              <p className="font-display text-lg font-semibold text-[#e6dff7]">
                Tiada rekod dijumpai
              </p>
              <p className="text-xs text-[#e2bdc7]">
                Cuba kata kunci atau kategori lain.
              </p>
            </div>
          ) : (
            groupedByDate.map(([dateISO, items]) => (
              <div key={dateISO} className="date-group space-y-2.5">
                <h2 className="text-xs font-semibold text-[#e2bdc7] px-1 tabular-nums">
                  {formatDateLongMS(dateISO)}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {items.map((receipt) => (
                    <div
                      key={receipt.id}
                      onClick={() =>
                        handleCardClick(receipt.id, receipt.merchant)
                      }
                      className="receipt-card bg-[#211d2e]/80 backdrop-blur-xl border border-[#5a3f48]/35 rounded-xl p-4 flex items-center justify-between gap-4 hover:border-[#00dbe9]/60 transition-all duration-200 cursor-pointer active:scale-[0.99]"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className={`w-11 h-11 rounded-lg border flex items-center justify-center shrink-0 ${getCategoryIconBoxStyle(
                            receipt.category
                          )}`}
                        >
                          <CategoryIcon
                            category={receipt.category}
                            merchant={receipt.merchant}
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-display text-base font-semibold text-[#e6dff7] truncate">
                            {receipt.merchant}
                          </p>
                          <p className="text-xs text-[#e2bdc7] tabular-nums">
                            {receipt.category} · {formatDateShortMS(receipt.dateISO)}
                          </p>
                        </div>
                      </div>
                      <p className="font-display text-lg font-semibold text-[#e6dff7] shrink-0 tabular-nums">
                        {formatCurrency(receipt.amount, profile.currency)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </section>
      </main>

      <BottomNavBar activeTab="Rekod" />
    </div>
  );
}
