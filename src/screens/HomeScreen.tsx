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

      {/* Saved Confirmation Toast Banner (Skrin Utama - Resit Disimpan) */}
      {receiptSavedBanner && (
        <div
          role="status"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2.5rem)] max-w-md flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#211d2e]/95 backdrop-blur-xl border border-[#00dbe9] shadow-[0_0_20px_rgba(0,219,233,0.4)]"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-[#00dbe9] shrink-0" />
            <span className="text-sm font-semibold text-[#e6dff7]">
              Resit berjaya disimpan!
            </span>
          </div>
          <button
            type="button"
            aria-label="Tutup notifikasi"
            onClick={dismissSavedBanner}
            className="text-[#e2bdc7] hover:text-[#e6dff7] p-1 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <main className="relative z-10 max-w-6xl mx-auto px-5 pt-5 flex flex-col gap-6">
        {/* Period Header */}
        <div className="flex items-center justify-between">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#00dbe9]">
            <Calendar className="w-4 h-4" />
            <span>Disember 2026</span>
          </div>
          <span className="text-xs font-medium text-[#e2bdc7]">
            Ringkasan Belanja
          </span>
        </div>

        {/* Desktop 2-column / Mobile stacked grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Hero Spending Card + Budget Progress */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            {/* Main Glowing Gradient Card */}
            <section
              aria-label="Jumlah Belanja Bulan Ini"
              className="relative rounded-2xl p-6 bg-gradient-to-br from-[#ff4799] via-[#ff4799] to-[#c55002] neon-card-glow overflow-hidden"
            >
              <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-[#fffbff]/10 blur-xl pointer-events-none" />
              <div className="relative z-10 flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-[#fffbff]/95">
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

                <p className="font-display text-3xl md:text-4xl font-bold text-[#fffbff] tracking-tight tabular-nums">
                  {formatCurrency(monthlySpent, profile.currency)}
                </p>

                <div className="pt-1 flex flex-wrap items-center gap-3 text-xs text-[#fffbff]/90">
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
              className="rounded-2xl p-5 bg-[#211d2e]/80 backdrop-blur-xl border border-[#5a3f48]/40 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#e6dff7]">
                  Bajet Bulan Ini
                </span>
                <span className="text-xs font-semibold text-[#00dbe9] tabular-nums">
                  {formatCurrency(monthlySpent, profile.currency)} /{' '}
                  {formatCurrency(budget, profile.currency)}
                </span>
              </div>

              <div className="w-full h-2.5 rounded-full bg-[#363244] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isOverBudget
                      ? 'bg-[#ffb4ab]'
                      : isNearBudget
                      ? 'bg-gradient-to-r from-[#ffb694] to-[#ff4799]'
                      : 'bg-gradient-to-r from-[#00dbe9] via-[#ff4799] to-[#c55002]'
                  }`}
                  style={{ width: `${pct.toFixed(1)}%` }}
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[#e2bdc7] tabular-nums">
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
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00dbe9] hover:text-[#7df4ff] transition-colors min-h-[36px] px-2 rounded-lg hover:bg-[#2b2839] whitespace-nowrap shrink-0"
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
              <h2 className="font-display text-lg font-semibold text-[#e6dff7]">
                Resit Terkini
              </h2>
              <button
                type="button"
                onClick={() => navigate('records')}
                className="text-xs font-semibold text-[#00dbe9] hover:text-[#7df4ff] transition-colors min-h-[36px] px-2 rounded-lg hover:bg-[#2b2839] whitespace-nowrap shrink-0"
              >
                Lihat Semua
              </button>
            </div>

            {recentReceipts.length === 0 ? (
              <div className="rounded-2xl bg-[#211d2e]/70 border border-[#5a3f48]/30 p-8 text-center space-y-3">
                <p className="text-base font-semibold text-[#e6dff7]">
                  Belum ada resit direkod
                </p>
                <p className="text-xs text-[#e2bdc7]">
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
                    className={`receipt-card group flex items-center justify-between p-4 rounded-xl bg-[#211d2e]/80 backdrop-blur-xl border transition-all duration-200 cursor-pointer active:scale-[0.99] ${
                      index === 0
                        ? 'border-[#00dbe9]/35 hover:border-[#00dbe9]/75'
                        : 'border-[#5a3f48]/40 hover:border-[#00dbe9]/60'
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
                        <h3 className="font-display text-base font-semibold text-[#e6dff7] truncate">
                          {receipt.merchant}
                        </h3>
                        <div className="flex items-center gap-1.5 text-xs text-[#e2bdc7]">
                          <span>{receipt.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            {formatDateShortMS(receipt.dateISO)}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right shrink-0 pl-3">
                      <p className="font-display text-lg font-semibold text-[#e6dff7] tabular-nums">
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
          className="flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#00dbe9] via-[#ff4799] to-[#ff4799] text-[#fffbff] fab-neon-glow active:scale-95 transition-all duration-200 whitespace-nowrap"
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
