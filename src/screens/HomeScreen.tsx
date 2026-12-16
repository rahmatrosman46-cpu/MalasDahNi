import React from 'react';
import {
  Calendar,
  Camera,
  CheckCircle2,
  SlidersHorizontal,
  TrendingUp,
  X,
} from 'lucide-react';
import { BottomNavBar } from '../components/BottomNavBar';
import { CategoryIcon, getCategoryIconBoxStyle } from '../components/CategoryIcon';
import { DesktopTopBar } from '../components/DesktopTopBar';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatDateShortMS } from '../utils/format';

export function HomeScreen() {
  const {
    navigate,
    receipts,
    profile,
    monthlySpent,
    receiptSavedBanner,
    dismissSavedBanner,
  } = useApp();

  const decemberReceipts = receipts.filter((r) => r.dateISO.startsWith('2026-12'));
  const recentReceipts = receipts.slice(0, 4);
  const budget = Math.max(100, profile.monthlyBudget || 1000);
  const pct = Math.min(100, (monthlySpent / budget) * 100);
  const balance = Math.max(0, budget - monthlySpent);
  const isOverBudget = monthlySpent > budget;
  const isNearBudget = !isOverBudget && pct >= 80;

  return (
    <div className="min-h-screen pb-36 md:pb-16 relative">
      <DesktopTopBar activeScreen="home" accountAriaLabel="Akaun" />

      {/* Saved Confirmation Toast Banner */}
      {receiptSavedBanner && (
        <div
          role="status"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2.5rem)] max-w-md flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white/95 backdrop-blur-xl border border-cyan-600 shadow-lg"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-cyan-700 shrink-0" />
            <span className="text-sm font-semibold text-slate-900">
              Resit berjaya disimpan!
            </span>
          </div>
          <button
            type="button"
            aria-label="Tutup notifikasi"
            onClick={dismissSavedBanner}
            className="text-slate-500 hover:text-slate-900 p-1 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <main className="relative z-10 max-w-6xl mx-auto px-5 pt-5 flex flex-col gap-6">
        {/* Period Header */}
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-cyan-700">
            <Calendar className="w-4 h-4" />
            <span>Disember 2026</span>
          </div>
          <span className="text-xs font-medium text-slate-600">
            Ringkasan Belanja
          </span>
        </div>

        {/* Desktop 2-column / Mobile stacked grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Hero Spending Card + Budget Progress */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {/* Main Gradient Card */}
            <section
              aria-label="Jumlah Belanja Bulan Ini"
              className="relative rounded-2xl p-6 bg-gradient-to-br from-[#ff4799] via-[#ff4799] to-[#c55002] neon-card-glow overflow-hidden"
            >
              <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/15 blur-xl pointer-events-none" />
              <div className="relative z-10 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-white/95">
                    Jumlah Belanja Bulan Ini
                  </p>
                  <a
                    href="#analisis"
                    onClick={(e) => {
                      e.preventDefault();
                      navigate('analytics');
                    }}
                    className="bg-white/20 hover:bg-white/30 text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <TrendingUp className="w-4 h-4" />
                    <span>Analisis</span>
                  </a>
                </div>

                <p className="font-display text-3xl md:text-4xl font-bold text-white tracking-tight tabular-nums">
                  {formatCurrency(monthlySpent, profile.currency)}
                </p>

                <div className="pt-1 flex flex-wrap items-center gap-3 text-xs text-white/90">
                  <span className="font-semibold tabular-nums">
                    {decemberReceipts.length} Resit Direkod
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Dikemas kini hari ini</span>
                </div>
              </div>
            </section>

            {/* Monthly Budget Card */}
            <section
              aria-label="Bar Bajet Bulanan"
              className="rounded-2xl p-5 bg-white border border-slate-200 shadow-sm flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-900">
                  Bajet Bulan Ini
                </span>
                <span className="text-xs font-semibold text-cyan-700 tabular-nums">
                  {formatCurrency(monthlySpent, profile.currency)} /{' '}
                  {formatCurrency(budget, profile.currency)}
                </span>
              </div>

              <div className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isOverBudget
                      ? 'bg-red-600'
                      : isNearBudget
                      ? 'bg-gradient-to-r from-orange-500 to-[#ff4799]'
                      : 'bg-gradient-to-r from-[#0891b2] via-[#ff4799] to-[#c55002]'
                  }`}
                  style={{ width: `${pct.toFixed(1)}%` }}
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-600 tabular-nums">
                  {isOverBudget
                    ? `Melebihi bajet sebanyak ${formatCurrency(
                        monthlySpent - budget,
                        profile.currency
                      )}`
                    : `Baki: ${formatCurrency(balance, profile.currency)} (${pct.toFixed(
                        1
                      )}% digunakan)`}
                </span>
                <button
                  type="button"
                  onClick={() => navigate('budget')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-700 hover:text-cyan-900 transition-colors min-h-[36px] px-2.5 rounded-lg hover:bg-slate-100 whitespace-nowrap shrink-0"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Ubah</span>
                </button>
              </div>
            </section>
          </div>

          {/* Right Column: Recent Receipts */}
          <section
            aria-label="Resit Terkini"
            className="lg:col-span-7 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Resit Terkini
              </h2>
              <button
                type="button"
                onClick={() => navigate('records')}
                className="text-xs font-semibold text-cyan-700 hover:text-cyan-900 transition-colors min-h-[36px] px-2.5 rounded-lg hover:bg-slate-100 whitespace-nowrap shrink-0"
              >
                Lihat Semua
              </button>
            </div>

            {recentReceipts.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-8 text-center space-y-3">
                <p className="text-base font-semibold text-slate-900">
                  Belum ada resit direkod
                </p>
                <p className="text-xs text-slate-600">
                  Tekan butang Imbas Resit untuk mula merekod perbelanjaan anda.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3" id="receipt-list">
                {recentReceipts.map((receipt, index) => (
                  <article
                    key={receipt.id}
                    onClick={() =>
                      navigate('receipt-detail', { receiptId: receipt.id })
                    }
                    className={`receipt-card group flex items-center justify-between p-4 rounded-xl bg-white shadow-xs border transition-all duration-200 cursor-pointer active:scale-[0.99] hover:shadow-md ${
                      index === 0
                        ? 'border-cyan-500/45 hover:border-cyan-600'
                        : 'border-slate-200 hover:border-cyan-600/60'
                    }`}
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
                      <div className="flex flex-col min-w-0">
                        <h3 className="font-display text-base font-semibold text-slate-900 truncate">
                          {receipt.merchant}
                        </h3>
                        <div className="flex items-center gap-1.5 text-xs text-slate-600">
                          <span>{receipt.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {formatDateShortMS(receipt.dateISO)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0 pl-3">
                      <p className="font-display text-lg font-semibold text-slate-900 tabular-nums">
                        {formatCurrency(receipt.amount, profile.currency)}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Mobile Centered Floating Action Button (FAB) */}
      <div className="md:hidden fixed bottom-20 left-1/2 -translate-x-1/2 z-40">
        <button
          id="scan-fab"
          type="button"
          onClick={() => navigate('scanner')}
          className="flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#0891b2] via-[#ff4799] to-[#ff4799] text-white fab-neon-glow active:scale-95 transition-all duration-200 whitespace-nowrap"
        >
          <Camera className="w-5 h-5" />
          <span className="text-sm font-semibold tracking-wide">
            Imbas Resit
          </span>
        </button>
      </div>

      <BottomNavBar activeTab="Utama" />
    </div>
  );
}
