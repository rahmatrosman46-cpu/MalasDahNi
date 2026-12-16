import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Calendar,
} from 'lucide-react';
import { BottomNavBar } from '../components/BottomNavBar';
import { CategoryIcon } from '../components/CategoryIcon';
import { useApp } from '../context/AppContext';
import { ReceiptCategory } from '../types';
import {
  formatCurrency,
  formatMonthShortYearMS,
  formatMonthYearMS,
  getPreviousMonthPrefix,
} from '../utils/format';

type PeriodFilter = 'week' | 'month' | 'year' | 'all' | 'custom';

const CATEGORY_COLORS: Record<ReceiptCategory, { hex: string; dotClass: string }> = {
  Makanan: { hex: '#ec4899', dotClass: 'bg-[#ec4899]' },
  'Barang Dapur': { hex: '#7c3aed', dotClass: 'bg-[#7c3aed]' },
  Pengangkutan: { hex: '#0891b2', dotClass: 'bg-[#0891b2]' },
  'Lain-lain': { hex: '#ea580c', dotClass: 'bg-[#ea580c]' },
};

export function AnalyticsScreen() {
  const { user, receipts, profile, currentMonthPrefix, navigate } = useApp();
  const [period, setPeriod] = useState<PeriodFilter>('month');
  const [customStart, setCustomStart] = useState(`${currentMonthPrefix}-01`);
  const [customEnd, setCustomEnd] = useState(`${currentMonthPrefix}-31`);
  const [showCustomDatePicker, setShowCustomDatePicker] = useState(false);

  const weekCutoffISO = useMemo(() => {
    if (!user) return '2026-12-10';
    const d = new Date();
    d.setDate(d.getDate() - 6);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }, [user]);

  const currentYear = currentMonthPrefix.slice(0, 4);

  const periodReceipts = useMemo(() => {
    if (period === 'week') {
      return receipts.filter((r) => r.dateISO >= weekCutoffISO);
    }
    if (period === 'month') {
      return receipts.filter((r) => r.dateISO.startsWith(currentMonthPrefix));
    }
    if (period === 'year') {
      return receipts.filter((r) => r.dateISO.startsWith(currentYear));
    }
    if (period === 'all') {
      return receipts;
    }
    return receipts.filter(
      (r) => r.dateISO >= customStart && r.dateISO <= customEnd
    );
  }, [receipts, period, weekCutoffISO, currentMonthPrefix, currentYear, customStart, customEnd]);

  const prevMonthSpent = useMemo(() => {
    const prevPrefix = getPreviousMonthPrefix(currentMonthPrefix);
    return receipts
      .filter((r) => r.dateISO.startsWith(prevPrefix))
      .reduce((s, r) => s + Number(r.amount || 0), 0);
  }, [receipts, currentMonthPrefix]);

  const totalSpent = useMemo(
    () => periodReceipts.reduce((s, r) => s + Number(r.amount || 0), 0),
    [periodReceipts]
  );

  const daysDivisor = useMemo(() => {
    if (period === 'week') return 7;
    if (period === 'month') return 30;
    if (period === 'year') return 365;
    return Math.max(1, new Set(periodReceipts.map((r) => r.dateISO)).size);
  }, [period, periodReceipts]);
  const dailyAvg = totalSpent / daysDivisor;

  const categoryBreakdown = useMemo(() => {
    const categories: ReceiptCategory[] = [
      'Makanan',
      'Barang Dapur',
      'Pengangkutan',
      'Lain-lain',
    ];
    return categories.map((cat) => {
      const sum = periodReceipts
        .filter((r) => r.category === cat)
        .reduce((acc, r) => acc + Number(r.amount || 0), 0);
      const pct = totalSpent > 0 ? Math.round((sum / totalSpent) * 100) : 0;
      return { category: cat, amount: sum, pct };
    });
  }, [periodReceipts, totalSpent]);

  // SVG Donut math (r = 46 -> circumference = 2 * PI * 46 = 289.026)
  const circumference = 289.026;
  const donutSegments = useMemo(() => {
    let offset = 0;
    return categoryBreakdown.map((item) => {
      const fraction = totalSpent > 0 ? item.amount / totalSpent : 0;
      const dashLen = fraction * circumference;
      const seg = {
        ...item,
        dashArray: `${dashLen.toFixed(2)} ${circumference.toFixed(2)}`,
        dashOffset: -offset,
        color: CATEGORY_COLORS[item.category].hex,
      };
      offset += dashLen;
      return seg;
    });
  }, [categoryBreakdown, totalSpent]);

  // Weekly trend bars M1..M4
  const weeklyTrend = useMemo(() => {
    const weeks = [
      { label: 'M1', min: '01', max: '07', total: 0 },
      { label: 'M2', min: '08', max: '14', total: 0 },
      { label: 'M3', min: '15', max: '21', total: 0 },
      { label: 'M4', min: '22', max: '31', total: 0 },
    ];
    for (const r of periodReceipts) {
      const day = r.dateISO.slice(8, 10);
      const target = weeks.find((w) => day >= w.min && day <= w.max) || weeks[3];
      target.total += Number(r.amount || 0);
    }
    const maxVal = Math.max(1, ...weeks.map((w) => w.total));
    return weeks.map((w) => ({
      ...w,
      heightPct: Math.max(12, Math.round((w.total / maxVal) * 90)),
      isPeak: w.total === maxVal && w.total > 0,
    }));
  }, [periodReceipts]);

  // Top 3 merchants
  const topMerchants = useMemo(() => {
    const map = new Map<
      string,
      { merchant: string; category: ReceiptCategory; count: number; total: number; latestId: string }
    >();
    for (const r of periodReceipts) {
      const existing = map.get(r.merchant);
      if (existing) {
        existing.count += 1;
        existing.total += Number(r.amount || 0);
      } else {
        map.set(r.merchant, {
          merchant: r.merchant,
          category: r.category,
          count: 1,
          total: Number(r.amount || 0),
          latestId: r.id,
        });
      }
    }
    return Array.from(map.values())
      .sort((a, b) => b.total - a.total)
      .slice(0, 3);
  }, [periodReceipts]);

  const periodTitleMap: Record<PeriodFilter, string> = {
    week: 'Jumlah Belanja (Minggu Ini)',
    month: `Jumlah Belanja (${formatMonthYearMS(`${currentMonthPrefix}-01`)})`,
    year: `Jumlah Belanja (Tahun ${currentYear})`,
    all: 'Jumlah Belanja (Semua Rekod)',
    custom: `Jumlah Belanja (${customStart} – ${customEnd})`,
  };

  const monthShortLabel =
    period === 'all'
      ? 'Semua'
      : period === 'year'
      ? currentYear
      : formatMonthShortYearMS(currentMonthPrefix);

  return (
    <div className="min-h-screen pb-24 md:pb-12 bg-[#f6f7fb] text-slate-900 relative">
      {/* TopAppBar */}
      <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md shadow-xs border-b border-slate-200">
        <div className="max-w-6xl mx-auto flex justify-between items-center w-full px-5 py-2.5">
          <button
            type="button"
            aria-label="Kembali"
            onClick={() => navigate('home')}
            className="w-11 h-11 rounded-xl text-slate-800 hover:bg-slate-100 active:scale-95 transition-all flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <h1 className="font-display text-lg font-bold text-slate-900 tracking-tight">
            Analisis Perbelanjaan
          </h1>

          <div className="flex items-center gap-4">
            <nav className="hidden md:flex items-center gap-5 mr-2">
              <button
                type="button"
                onClick={() => navigate('home')}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
              >
                Utama
              </button>
              <button
                type="button"
                onClick={() => navigate('scanner')}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
              >
                Imbas
              </button>
              <button
                type="button"
                onClick={() => navigate('records')}
                className="text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
              >
                Rekod
              </button>
            </nav>

            <button
              type="button"
              aria-label="Penapis Kalendar"
              onClick={() => {
                setPeriod('custom');
                setShowCustomDatePicker((s) => !s);
              }}
              className="w-11 h-11 rounded-xl text-cyan-700 hover:bg-slate-100 active:scale-95 transition-all flex items-center justify-center"
            >
              <Calendar className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-5 pt-5 space-y-6">
        {/* Period Filter Buttons */}
        <section aria-label="Penapis Tempoh" className="space-y-3">
          <div
            id="period-chips"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1"
          >
            {(
              [
                { id: 'week', label: 'Minggu Ini' },
                { id: 'month', label: 'Bulan Ini' },
                { id: 'year', label: 'Tahun Ini' },
                { id: 'all', label: 'Semua' },
                { id: 'custom', label: 'Tersuai' },
              ] as { id: PeriodFilter; label: string }[]
            ).map((item) => {
              const isActive = period === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setPeriod(item.id);
                    setShowCustomDatePicker(item.id === 'custom');
                  }}
                  className={`period-chip shrink-0 px-4 py-2 rounded-lg text-xs font-semibold border transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-cyan-50 text-cyan-800 border-cyan-600 neon-cyan-glow'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {showCustomDatePicker && (
            <div className="flex flex-wrap items-center gap-3 p-3.5 rounded-xl bg-white border border-cyan-600/35 shadow-xs">
              <div className="flex items-center gap-2">
                <label className="text-xs text-slate-600">Dari:</label>
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="rounded-lg bg-slate-50 border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs text-slate-600">Hingga:</label>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="rounded-lg bg-slate-50 border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
                />
              </div>
            </div>
          )}
        </section>

        {/* Main Summary Card */}
        <section className="bg-white rounded-2xl p-5 md:p-6 border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-pink-500/10 to-transparent rounded-bl-full pointer-events-none" />
          <div className="relative z-10 flex flex-col gap-2.5">
            <p className="text-sm text-slate-600">{periodTitleMap[period]}</p>
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="font-display text-3xl md:text-4xl font-bold text-slate-900 tracking-tight tabular-nums">
                {formatCurrency(totalSpent, profile.currency)}
              </h2>
              <span
                className={`text-xs font-semibold ${
                  period === 'month' && prevMonthSpent > 0 && totalSpent > prevMonthSpent
                    ? 'text-orange-700'
                    : period === 'month' && prevMonthSpent > 0
                    ? 'text-emerald-700'
                    : 'text-slate-500'
                }`}
              >
                {period === 'month' && prevMonthSpent > 0
                  ? `${totalSpent > prevMonthSpent ? '↑' : '↓'} ${Math.abs(
                      ((totalSpent - prevMonthSpent) / prevMonthSpent) * 100
                    ).toFixed(1)}% berbanding bulan lepas`
                  : totalSpent > 0 || periodReceipts.length > 0
                  ? `${periodReceipts.length} resit dalam tempoh ini`
                  : 'Tiada data untuk tempoh ini'}
              </span>
            </div>
            <div className="pt-1 flex items-center gap-2 text-slate-600">
              <Activity className="w-4 h-4 text-cyan-700" />
              <p className="text-xs">
                Purata:{' '}
                <span className="text-slate-900 font-semibold tabular-nums">
                  {formatCurrency(dailyAvg, profile.currency)} / hari
                </span>
              </p>
            </div>
          </div>
        </section>

        {/* Charts Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Category Breakdown Donut */}
          <section className="bg-white rounded-2xl p-5 md:p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Pecahan Mengikut Kategori
              </h3>
              <span className="text-xs font-semibold text-cyan-700">
                4 Kategori
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6">
              <div className="relative w-44 h-44 shrink-0 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                  <circle
                    className="text-slate-200"
                    cx="60"
                    cy="60"
                    fill="none"
                    r="46"
                    stroke="currentColor"
                    strokeWidth="14"
                  />
                  {donutSegments.map((seg) => (
                    <circle
                      key={seg.category}
                      cx="60"
                      cy="60"
                      fill="none"
                      r="46"
                      stroke={seg.color}
                      strokeDasharray={seg.dashArray}
                      strokeDashoffset={seg.dashOffset}
                      strokeLinecap="butt"
                      strokeWidth="14"
                    />
                  ))}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[11px] text-slate-500">Jumlah</span>
                  <span className="font-display text-base font-bold text-slate-900 tabular-nums">
                    {formatCurrency(totalSpent, profile.currency)}
                  </span>
                </div>
              </div>

              <div className="w-full space-y-2.5">
                {categoryBreakdown.map((item) => (
                  <div
                    key={item.category}
                    className="flex items-center justify-between p-1.5 rounded-lg hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-3 h-3 rounded-full shrink-0 ${
                          CATEGORY_COLORS[item.category].dotClass
                        }`}
                      />
                      <span className="text-sm text-slate-800">
                        {item.category}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-semibold text-slate-900 block tabular-nums">
                        {formatCurrency(item.amount, profile.currency)}
                      </span>
                      <span className="text-[11px] text-slate-500 tabular-nums">
                        {item.pct}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Weekly Trend Bar Chart */}
          <section className="bg-white rounded-2xl p-5 md:p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Trend Perbelanjaan Mingguan
              </h3>
              <span className="text-xs font-semibold text-pink-600">
                {monthShortLabel}
              </span>
            </div>

            <div className="h-52 flex items-end justify-between gap-4 pt-6 px-2 border-b border-slate-200 pb-2">
              {weeklyTrend.map((week) => (
                <div
                  key={week.label}
                  className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group"
                >
                  <span
                    className={`text-xs tabular-nums transition-colors ${
                      week.isPeak
                        ? 'font-bold text-pink-600'
                        : 'text-slate-600 group-hover:text-slate-900'
                    }`}
                  >
                    {formatCurrency(Math.round(week.total), profile.currency).replace(
                      /\.00$/,
                      ''
                    )}
                  </span>
                  <div
                    style={{ height: `${week.heightPct}%` }}
                    className={`w-full max-w-[44px] rounded-t-lg transition-all duration-300 ${
                      week.isPeak
                        ? 'bg-gradient-to-t from-[#7c3aed] to-[#ff4799] shadow-md'
                        : 'bg-slate-200 group-hover:bg-cyan-500/45'
                    }`}
                  />
                  <span
                    className={`text-xs font-semibold mt-1 ${
                      week.isPeak ? 'text-cyan-700 font-bold' : 'text-slate-600'
                    }`}
                  >
                    {week.label}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Top 3 Merchants */}
        <section className="bg-white rounded-2xl p-5 md:p-6 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Perbelanjaan Tertinggi Mengikut Kedai
            </h3>
            <span className="text-xs text-slate-500">3 Teratas</span>
          </div>

          {topMerchants.length === 0 ? (
            <div className="py-8 text-center rounded-xl bg-slate-50 border border-dashed border-slate-200">
              <p className="text-sm font-medium text-slate-600">
                Tiada data untuk tempoh ini
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Rekod resit anda akan dipaparkan di sini mengikut kedai paling kerap.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {topMerchants.map((m, idx) => (
                <button
                  key={m.merchant}
                  type="button"
                  onClick={() =>
                    navigate('receipt-detail', { receiptId: m.latestId })
                  }
                  className="text-left flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-cyan-600/60 hover:bg-white hover:shadow-sm transition-all active:scale-[0.99]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        idx === 0
                          ? 'bg-violet-100 text-violet-700'
                          : idx === 1
                          ? 'bg-pink-100 text-pink-700'
                          : 'bg-cyan-100 text-cyan-700'
                      }`}
                    >
                      <CategoryIcon category={m.category} merchant={m.merchant} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {m.merchant}
                      </p>
                      <p className="text-xs text-slate-600 tabular-nums">
                        {m.count} resit
                      </p>
                    </div>
                  </div>
                  <span className="font-display text-base font-bold text-slate-900 tabular-nums shrink-0 pl-2">
                    {formatCurrency(m.total, profile.currency)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      </main>

      <BottomNavBar activeTab="Rekod" />
    </div>
  );
}
