import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Fuel,
  Minus,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Utensils,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatMonthYearMS } from '../utils/format';

export function BudgetScreen() {
  const {
    navigate,
    goBack,
    profile,
    receipts,
    currentMonthPrefix,
    currentMonthSpent,
    updateProfileSettings,
    showToast,
  } = useApp();
  const currentMonthLabel = formatMonthYearMS(`${currentMonthPrefix}-01`);

  const [totalBudget, setTotalBudget] = useState(profile.monthlyBudget);
  const [catMakanan, setCatMakanan] = useState(profile.budgetMakanan);
  const [catPengangkutan, setCatPengangkutan] = useState(
    profile.budgetPengangkutan
  );
  const [catDapur, setCatDapur] = useState(profile.budgetBarangDapur);
  const [catLain, setCatLain] = useState(profile.budgetLainLain);
  const [alert80, setAlert80] = useState(profile.budgetAlert80);
  const [alertExceeded, setAlertExceeded] = useState(
    profile.budgetAlertExceeded
  );

  const spentByCategory = useMemo(() => {
    const monthReceipts = receipts.filter((r) =>
      r.dateISO.startsWith(currentMonthPrefix)
    );
    return {
      Makanan: monthReceipts
        .filter((r) => r.category === 'Makanan')
        .reduce((s, r) => s + Number(r.amount || 0), 0),
      Pengangkutan: monthReceipts
        .filter((r) => r.category === 'Pengangkutan')
        .reduce((s, r) => s + Number(r.amount || 0), 0),
      'Barang Dapur': monthReceipts
        .filter((r) => r.category === 'Barang Dapur')
        .reduce((s, r) => s + Number(r.amount || 0), 0),
      'Lain-lain': monthReceipts
        .filter((r) => r.category === 'Lain-lain')
        .reduce((s, r) => s + Number(r.amount || 0), 0),
    };
  }, [receipts, currentMonthPrefix]);

  const effectiveBudget = Math.min(1000000, Math.max(100, Number(totalBudget) || 1000));
  const pct = Math.min(100, (currentMonthSpent / effectiveBudget) * 100);
  const balance = Math.max(0, effectiveBudget - currentMonthSpent);
  const statusLabel =
    currentMonthSpent > effectiveBudget
      ? 'Melebihi Had'
      : pct >= 80
      ? 'Hampir Had'
      : 'Terkawal';

  const handleSave = async () => {
    await updateProfileSettings({
      monthlyBudget: effectiveBudget,
      budgetMakanan: catMakanan,
      budgetPengangkutan: catPengangkutan,
      budgetBarangDapur: catDapur,
      budgetLainLain: catLain,
      budgetAlert80: alert80,
      budgetAlertExceeded: alertExceeded,
    });
    showToast('Tetapan bajet berjaya disimpan!');
    navigate('home');
  };

  return (
    <div className="min-h-screen bg-[#f6f7fb] text-slate-900 relative pb-28">
      {/* Top App Bar */}
      <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-xl mx-auto flex items-center justify-between px-5 py-2.5">
          <button
            type="button"
            aria-label="Kembali"
            onClick={() => goBack('profile')}
            className="w-11 h-11 flex items-center justify-center rounded-full text-slate-800 hover:bg-slate-100 active:scale-95 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display text-lg font-bold text-slate-900 tracking-tight text-center">
            Tetapan Bajet Bulanan
          </h1>
          <div className="w-11 h-11" />
        </div>
      </header>

      <main className="relative z-10 max-w-xl mx-auto px-5 pt-5 space-y-6">
        {/* Current Budget Summary Card */}
        <section
          aria-label="Ringkasan Bajet Semasa"
          className="relative overflow-hidden rounded-2xl bg-white border border-slate-200 p-5 shadow-sm"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">
                Bajet Bulan {currentMonthLabel}
              </span>
              <span
                className={`text-xs font-semibold ${
                  currentMonthSpent > effectiveBudget
                    ? 'text-red-700'
                    : pct >= 80
                    ? 'text-orange-700'
                    : 'text-emerald-700'
                }`}
              >
                {statusLabel}
              </span>
            </div>

            <div className="font-display text-3xl font-bold text-slate-900 tracking-tight tabular-nums">
              {formatCurrency(effectiveBudget, profile.currency)}
            </div>

            <div className="pt-1 space-y-1.5">
              <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#ff4799] via-[#c55002] to-[#0891b2] transition-all duration-300"
                  style={{ width: `${pct.toFixed(1)}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="text-slate-600">
                  {formatCurrency(currentMonthSpent, profile.currency)} dibelanjakan (
                  {pct.toFixed(1)}%)
                </span>
                <span className="text-cyan-700 font-semibold">
                  Baki: {formatCurrency(balance, profile.currency)}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Total Monthly Budget Limit */}
        <section aria-label="Had Bajet Keseluruhan" className="space-y-2.5">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Had Bajet Keseluruhan
          </h2>
          <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="total-budget-input"
                className="block text-xs font-semibold text-slate-600"
              >
                Jumlah Had Bulanan
              </label>
              <div className="flex items-center bg-slate-50 border border-slate-300 focus-within:border-cyan-700 rounded-xl px-4 py-2.5 transition-colors">
                <span className="font-display text-base font-semibold text-cyan-700 mr-2">
                  RM
                </span>
                <input
                  id="total-budget-input"
                  type="number"
                  min={100}
                  max={1000000}
                  step={50}
                  value={totalBudget}
                  onChange={(e) =>
                    setTotalBudget(Math.min(1000000, Number(e.target.value) || 0))
                  }
                  className="w-full bg-transparent border-none p-0 font-display text-xl font-semibold text-slate-900 tabular-nums focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <input
                id="budget-slider"
                type="range"
                aria-label="Peluncur Had Bajet"
                min={200}
                max={3000}
                step={50}
                value={Math.min(3000, Math.max(200, totalBudget))}
                onChange={(e) => setTotalBudget(Number(e.target.value))}
                className="neon-slider w-full h-1.5 bg-slate-200 rounded-full appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-slate-500 tabular-nums">
                <span>RM 200</span>
                <span>RM 3,000</span>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 pt-1">
              {[500, 1000, 1500, 2000].map((preset) => {
                const isSelected = effectiveBudget === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setTotalBudget(preset)}
                    className={`py-2 px-2 rounded-lg text-xs font-semibold border transition-all active:scale-95 tabular-nums whitespace-nowrap ${
                      isSelected
                        ? 'bg-cyan-50 border-cyan-600 text-cyan-800'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    RM {preset.toLocaleString('en-US')}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Category Limits */}
        <section aria-label="Had Mengikut Kategori" className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Had Mengikut Kategori
            </h2>
            <span className="text-xs text-slate-500">4 Kategori</span>
          </div>

          <div className="space-y-2.5">
            {[
              {
                label: 'Makanan',
                spent: spentByCategory.Makanan,
                value: catMakanan,
                setter: setCatMakanan,
                icon: <Utensils className="w-5 h-5" />,
                iconBg: 'bg-pink-50 text-pink-600 border border-pink-200',
              },
              {
                label: 'Pengangkutan',
                spent: spentByCategory.Pengangkutan,
                value: catPengangkutan,
                setter: setCatPengangkutan,
                icon: <Fuel className="w-5 h-5" />,
                iconBg: 'bg-cyan-50 text-cyan-700 border border-cyan-200',
              },
              {
                label: 'Barang Dapur',
                spent: spentByCategory['Barang Dapur'],
                value: catDapur,
                setter: setCatDapur,
                icon: <ShoppingCart className="w-5 h-5" />,
                iconBg: 'bg-violet-50 text-violet-700 border border-violet-200',
              },
              {
                label: 'Lain-lain',
                spent: spentByCategory['Lain-lain'],
                value: catLain,
                setter: setCatLain,
                icon: <ShoppingBag className="w-5 h-5" />,
                iconBg: 'bg-orange-50 text-orange-700 border border-orange-200',
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl bg-white border border-slate-200 shadow-xs p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${item.iconBg}`}
                  >
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 truncate">
                      {item.label}
                    </h3>
                    <p className="text-xs text-slate-600 tabular-nums">
                      Sudah guna {formatCurrency(item.spent, profile.currency)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label={`Kurangkan bajet ${item.label}`}
                    onClick={() => item.setter((v) => Math.max(0, v - 25))}
                    className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-200 flex items-center justify-center active:scale-95 transition-all"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-24 text-center text-xs font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(item.value, profile.currency)}
                  </span>
                  <button
                    type="button"
                    aria-label={`Tambah bajet ${item.label}`}
                    onClick={() => item.setter((v) => v + 25)}
                    className="w-8 h-8 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 hover:text-cyan-800 hover:bg-slate-200 flex items-center justify-center active:scale-95 transition-all"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Alerts */}
        <section aria-label="Peringatan & Amaran" className="space-y-2.5">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Peringatan &amp; Amaran
          </h2>
          <div className="rounded-2xl bg-white border border-slate-200 shadow-sm divide-y divide-slate-200">
            <div className="p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-900">
                  Amaran apabila capai 80% bajet
                </p>
                <p className="text-xs text-slate-600">
                  Hantar peringatan awal ke telefon anda
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={alert80}
                onClick={() => setAlert80((v) => !v)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                  alert80 ? 'bg-cyan-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                    alert80 ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-slate-900">
                  Notifikasi jika melebihi had
                </p>
                <p className="text-xs text-slate-600">
                  Maklumkan serta-merta jika bajet terlampau
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={alertExceeded}
                onClick={() => setAlertExceeded((v) => !v)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                  alertExceeded ? 'bg-cyan-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                    alertExceeded ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Sticky Bottom Save Button */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-lg px-5 py-4 border-t border-slate-200">
        <div className="max-w-xl mx-auto">
          <button
            id="save-budget-btn"
            type="button"
            onClick={handleSave}
            className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#ff4799] to-[#c55002] text-white text-sm font-semibold neon-pink-glow active:scale-95 transition-all"
          >
            Simpan Tetapan Bajet
          </button>
        </div>
      </div>
    </div>
  );
}
