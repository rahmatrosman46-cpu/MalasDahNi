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
import { formatCurrency } from '../utils/format';

export function BudgetScreen() {
  const {
    navigate,
    profile,
    receipts,
    monthlySpent,
    updateProfileSettings,
    showToast,
  } = useApp();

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
    const dec = receipts.filter((r) => r.dateISO.startsWith('2026-12'));
    return {
      Makanan: dec
        .filter((r) => r.category === 'Makanan')
        .reduce((s, r) => s + Number(r.amount || 0), 0),
      Pengangkutan: dec
        .filter((r) => r.category === 'Pengangkutan')
        .reduce((s, r) => s + Number(r.amount || 0), 0),
      'Barang Dapur': dec
        .filter((r) => r.category === 'Barang Dapur')
        .reduce((s, r) => s + Number(r.amount || 0), 0),
      'Lain-lain': dec
        .filter((r) => r.category === 'Lain-lain')
        .reduce((s, r) => s + Number(r.amount || 0), 0),
    };
  }, [receipts]);

  const effectiveBudget = Math.max(100, Number(totalBudget) || 1000);
  const pct = Math.min(100, (monthlySpent / effectiveBudget) * 100);
  const balance = Math.max(0, effectiveBudget - monthlySpent);
  const statusLabel =
    monthlySpent > effectiveBudget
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
    <div className="min-h-screen bg-[#0f1321] text-[#dfe1f6] relative pb-28">
      {/* Top App Bar */}
      <header className="sticky top-0 z-40 w-full bg-[#1b1f2e]/85 backdrop-blur-md border-b border-[#5b3f46]/25">
        <div className="max-w-xl mx-auto flex items-center justify-between px-5 py-2.5">
          <button
            type="button"
            aria-label="Kembali"
            onClick={() => navigate('profile')}
            className="w-11 h-11 flex items-center justify-center rounded-full text-[#dfe1f6] hover:bg-[#252939] active:scale-95 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display text-lg font-bold text-[#dfe1f6] tracking-tight text-center">
            Tetapan Bajet Bulanan
          </h1>
          <div className="w-11 h-11" />
        </div>
      </header>

      <main className="relative z-10 max-w-xl mx-auto px-5 pt-5 space-y-6">
        {/* Current Budget Summary Card */}
        <section
          aria-label="Ringkasan Bajet Semasa"
          className="relative overflow-hidden rounded-2xl bg-[#1b1f2e]/85 backdrop-blur-xl border border-[#5b3f46]/35 p-5 shadow-lg"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#e3bdc5]">
                Bajet Bulan Disember 2026
              </span>
              <span
                className={`text-xs font-semibold ${
                  monthlySpent > effectiveBudget
                    ? 'text-[#ffb4ab]'
                    : pct >= 80
                    ? 'text-[#ffb59d]'
                    : 'text-[#00C48C]'
                }`}
              >
                {statusLabel}
              </span>
            </div>

            <div className="font-display text-3xl font-bold text-[#dfe1f6] tracking-tight tabular-nums">
              {formatCurrency(effectiveBudget, profile.currency)}
            </div>

            <div className="pt-1 space-y-1.5">
              <div className="w-full h-2.5 bg-[#090e1c] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#ff4a8e] via-[#b83900] to-[#00dfc6] transition-all duration-300"
                  style={{ width: `${pct.toFixed(1)}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className="text-[#e3bdc5]">
                  {formatCurrency(monthlySpent, profile.currency)} dibelanjakan (
                  {pct.toFixed(1)}%)
                </span>
                <span className="text-[#00dfc6] font-semibold">
                  Baki: {formatCurrency(balance, profile.currency)}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Total Monthly Budget Limit */}
        <section aria-label="Had Bajet Keseluruhan" className="space-y-2.5">
          <h2 className="font-display text-base font-semibold text-[#dfe1f6]">
            Had Bajet Keseluruhan
          </h2>
          <div className="rounded-2xl bg-[#1b1f2e]/85 backdrop-blur-xl border border-[#5b3f46]/35 p-4 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="total-budget-input"
                className="block text-xs font-semibold text-[#e3bdc5]"
              >
                Jumlah Had Bulanan
              </label>
              <div className="flex items-center bg-[#090e1c]/90 border border-[#5b3f46]/45 focus-within:border-[#00dfc6] rounded-xl px-4 py-2.5 transition-colors">
                <span className="font-display text-base font-semibold text-[#00dfc6] mr-2">
                  RM
                </span>
                <input
                  id="total-budget-input"
                  type="number"
                  min={100}
                  step={50}
                  value={totalBudget}
                  onChange={(e) => setTotalBudget(Number(e.target.value) || 0)}
                  className="w-full bg-transparent border-none p-0 font-display text-xl font-semibold text-[#dfe1f6] tabular-nums focus:outline-none"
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
                className="neon-slider w-full h-1.5 bg-[#090e1c] rounded-full appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-[#e3bdc5] tabular-nums">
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
                        ? 'bg-[#00dfc6]/15 border-[#00dfc6] text-[#00dfc6]'
                        : 'bg-[#090e1c] border-[#5b3f46]/35 text-[#e3bdc5] hover:bg-[#252939]'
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
            <h2 className="font-display text-base font-semibold text-[#dfe1f6]">
              Had Mengikut Kategori
            </h2>
            <span className="text-xs text-[#e3bdc7]">4 Kategori</span>
          </div>

          <div className="space-y-2.5">
            {[
              {
                label: 'Makanan',
                spent: spentByCategory.Makanan,
                value: catMakanan,
                setter: setCatMakanan,
                icon: <Utensils className="w-5 h-5" />,
                iconBg: 'bg-[#ff4a8e]/20 text-[#ffb1c5]',
              },
              {
                label: 'Pengangkutan',
                spent: spentByCategory.Pengangkutan,
                value: catPengangkutan,
                setter: setCatPengangkutan,
                icon: <Fuel className="w-5 h-5" />,
                iconBg: 'bg-[#00dfc6]/15 text-[#00dfc6]',
              },
              {
                label: 'Barang Dapur',
                spent: spentByCategory['Barang Dapur'],
                value: catDapur,
                setter: setCatDapur,
                icon: <ShoppingCart className="w-5 h-5" />,
                iconBg: 'bg-[#8A2BE2]/20 text-[#ffb1c5]',
              },
              {
                label: 'Lain-lain',
                spent: spentByCategory['Lain-lain'],
                value: catLain,
                setter: setCatLain,
                icon: <ShoppingBag className="w-5 h-5" />,
                iconBg: 'bg-[#b83900]/30 text-[#ffb59d]',
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl bg-[#1b1f2e]/85 backdrop-blur-xl border border-[#5b3f46]/35 p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${item.iconBg}`}
                  >
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-[#dfe1f6] truncate">
                      {item.label}
                    </h3>
                    <p className="text-xs text-[#e3bdc5] tabular-nums">
                      Sudah guna {formatCurrency(item.spent, profile.currency)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label={`Kurangkan bajet ${item.label}`}
                    onClick={() => item.setter((v) => Math.max(0, v - 25))}
                    className="w-8 h-8 rounded-lg bg-[#090e1c] border border-[#5b3f46]/40 text-[#e3bdc5] hover:text-[#dfe1f6] flex items-center justify-center active:scale-95 transition-all"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-24 text-center text-xs font-semibold text-[#dfe1f6] tabular-nums">
                    {formatCurrency(item.value, profile.currency)}
                  </span>
                  <button
                    type="button"
                    aria-label={`Tambah bajet ${item.label}`}
                    onClick={() => item.setter((v) => v + 25)}
                    className="w-8 h-8 rounded-lg bg-[#090e1c] border border-[#5b3f46]/40 text-[#e3bdc5] hover:text-[#00dfc6] flex items-center justify-center active:scale-95 transition-all"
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
          <h2 className="font-display text-base font-semibold text-[#dfe1f6]">
            Peringatan &amp; Amaran
          </h2>
          <div className="rounded-2xl bg-[#1b1f2e]/85 backdrop-blur-xl border border-[#5b3f46]/35 divide-y divide-[#5b3f46]/25">
            <div className="p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-[#dfe1f6]">
                  Amaran apabila capai 80% bajet
                </p>
                <p className="text-xs text-[#e3bdc5]">
                  Hantar peringatan awal ke telefon anda
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={alert80}
                onClick={() => setAlert80((v) => !v)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
                  alert80 ? 'bg-[#00dfc6]' : 'bg-[#303444]'
                }`}
              >
                <span
                  className={`mt-0.5 ml-0.5 inline-block h-5 w-5 transform rounded-full bg-[#090e1c] shadow transition ${
                    alert80 ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="p-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-[#dfe1f6]">
                  Notifikasi jika melebihi had
                </p>
                <p className="text-xs text-[#e3bdc5]">
                  Maklumkan serta-merta jika bajet terlampau
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={alertExceeded}
                onClick={() => setAlertExceeded((v) => !v)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
                  alertExceeded ? 'bg-[#00dfc6]' : 'bg-[#303444]'
                }`}
              >
                <span
                  className={`mt-0.5 ml-0.5 inline-block h-5 w-5 transform rounded-full bg-[#090e1c] shadow transition ${
                    alertExceeded ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Sticky Bottom Save Button */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#0f1321]/85 backdrop-blur-lg px-5 py-4 border-t border-[#5b3f46]/25">
        <div className="max-w-xl mx-auto">
          <button
            id="save-budget-btn"
            type="button"
            onClick={handleSave}
            className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#ff4a8e] to-[#b83900] text-[#fffbff] text-sm font-semibold shadow-lg active:scale-95 transition-all"
          >
            Simpan Tetapan Bajet
          </button>
        </div>
      </div>
    </div>
  );
}
