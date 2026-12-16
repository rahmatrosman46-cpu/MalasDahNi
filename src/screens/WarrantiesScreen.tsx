import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  BellRing,
  Clock,
  PlusCircle,
  ShieldCheck,
} from 'lucide-react';
import { WarrantyIcon } from '../components/CategoryIcon';
import { useApp } from '../context/AppContext';
import {
  daysRemainingFromToday,
  formatDateLongMS,
  getWarrantyStatus,
} from '../utils/format';

type WarrantyFilter = 'semua' | 'aktif' | 'akan-tamat' | 'tamat-tempoh';

export function WarrantiesScreen() {
  const {
    navigate,
    warranties,
    receipts,
    profile,
    updateProfileSettings,
    showToast,
  } = useApp();
  const [filter, setFilter] = useState<WarrantyFilter>('semua');

  const enrichedWarranties = useMemo(
    () =>
      warranties.map((w) => ({
        ...w,
        status: getWarrantyStatus(w.expiryDateISO),
        daysLeft: daysRemainingFromToday(w.expiryDateISO),
      })),
    [warranties]
  );

  const activeCount = enrichedWarranties.filter(
    (w) => w.status === 'aktif' || w.status === 'akan-tamat'
  ).length;
  const expiringSoonCount = enrichedWarranties.filter(
    (w) => w.status === 'akan-tamat'
  ).length;

  const filtered = useMemo(() => {
    if (filter === 'semua') return enrichedWarranties;
    return enrichedWarranties.filter((w) => w.status === filter);
  }, [enrichedWarranties, filter]);

  const handleOpenReceipt = (e: React.MouseEvent, linkedId: string) => {
    e.preventDefault();
    const target =
      receipts.find((r) => r.id === linkedId) || receipts[0];
    if (target) {
      navigate('receipt-detail', { receiptId: target.id });
    } else {
      navigate('records');
    }
  };

  return (
    <div className="min-h-screen bg-[#0f1321] text-[#dfe1f6] relative pb-28">
      {/* TopAppBar */}
      <header className="sticky top-0 z-40 bg-[#1b1f2e]/85 backdrop-blur-md border-b border-[#5b3f46]/25">
        <div className="max-w-2xl mx-auto flex justify-between items-center w-full px-5 py-2.5">
          <button
            type="button"
            aria-label="Kembali"
            onClick={() => navigate('profile')}
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#dfe1f6] hover:bg-[#252939] active:scale-95 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display text-lg font-bold tracking-tight text-[#dfe1f6]">
            Peringatan Waranti
          </h1>
          <button
            type="button"
            aria-label="Notifikasi"
            onClick={() =>
              showToast(
                `${expiringSoonCount} waranti akan tamat dalam masa 30 hari`
              )
            }
            className="relative w-11 h-11 rounded-full flex items-center justify-center text-[#e3bdc5] hover:bg-[#252939] hover:text-[#dfe1f6] active:scale-95 transition-all"
          >
            <Bell className="w-5 h-5" />
            {expiringSoonCount > 0 && (
              <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-[#ff4a8e]" />
            )}
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-5 pt-5 space-y-6">
        {/* Stat Cards */}
        <section className="grid grid-cols-2 gap-3">
          <div className="bg-[#1b1f2e]/85 backdrop-blur-md border border-[#00dfc6]/30 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="w-8 h-8 rounded-lg bg-[#00dfc6]/15 text-[#00dfc6] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </span>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-[#dfe1f6] tabular-nums">
                {activeCount}
              </p>
              <p className="text-xs font-semibold text-[#00dfc6] mt-0.5">
                Waranti Aktif
              </p>
            </div>
          </div>

          <div className="bg-[#1b1f2e]/85 backdrop-blur-md border border-[#ffb59d]/30 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="w-8 h-8 rounded-lg bg-[#b83900]/25 text-[#ffb59d] flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </span>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-[#dfe1f6] tabular-nums">
                {expiringSoonCount}
              </p>
              <p className="text-xs font-semibold text-[#ffb59d] mt-0.5">
                Akan Tamat (30 Hari)
              </p>
            </div>
          </div>
        </section>

        {/* Filter Chips */}
        <section aria-label="Penapis Waranti">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {(
              [
                { id: 'semua', label: 'Semua' },
                { id: 'aktif', label: 'Aktif' },
                { id: 'akan-tamat', label: 'Akan Tamat' },
                { id: 'tamat-tempoh', label: 'Tamat Tempoh' },
              ] as { id: WarrantyFilter; label: string }[]
            ).map((item) => {
              const isActive = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`filter-chip shrink-0 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-all whitespace-nowrap ${
                    isActive
                      ? 'border-[#00dfc6] bg-[#00dfc6]/15 text-[#00dfc6]'
                      : 'border-[#5b3f46]/35 bg-[#171b2a] text-[#e3bdc5] hover:bg-[#252939]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Warranty List */}
        <section className="space-y-3" id="warranty-list">
          {filtered.map((w) => (
            <article
              key={w.id}
              className={`warranty-card bg-[#1b1f2e]/85 backdrop-blur-md border rounded-2xl p-4 transition-all ${
                w.status === 'tamat-tempoh'
                  ? 'border-[#5b3f46]/30 opacity-85'
                  : w.status === 'akan-tamat'
                  ? 'border-[#ffb59d]/40 hover:border-[#ffb59d]/70'
                  : 'border-[#5b3f46]/40 hover:border-[#00dfc6]/60'
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-11 h-11 rounded-lg bg-[#252939] border border-[#5b3f46]/35 flex items-center justify-center shrink-0 ${
                    w.status === 'tamat-tempoh'
                      ? 'text-[#e3bdc5]'
                      : w.status === 'akan-tamat'
                      ? 'text-[#ffb1c5]'
                      : 'text-[#00dfc6]'
                  }`}
                >
                  <WarrantyIcon
                    productName={w.productName}
                    category={w.category}
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <h2 className="font-display text-base font-semibold text-[#dfe1f6] truncate">
                    {w.productName}
                  </h2>
                  <p className="text-xs text-[#e3bdc5] mt-1 tabular-nums">
                    Kedai: {w.storeName} · Tamat:{' '}
                    {formatDateLongMS(w.expiryDateISO)}
                  </p>
                  <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-[#5b3f46]/25">
                    <span
                      className={`text-xs font-semibold tabular-nums ${
                        w.status === 'akan-tamat'
                          ? 'text-[#ffb59d]'
                          : w.status === 'aktif'
                          ? 'text-[#00dfc6]'
                          : 'text-[#e3bdc5]'
                      }`}
                    >
                      {w.status === 'akan-tamat'
                        ? `Tinggal ${w.daysLeft} hari`
                        : w.status === 'aktif'
                        ? 'Aktif'
                        : 'Tamat Tempoh'}
                    </span>

                    <a
                      href="#lihat-resit"
                      onClick={(e) => handleOpenReceipt(e, w.linkedReceiptId)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#00dfc6] hover:underline"
                    >
                      <span>Lihat Resit</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </section>

        {/* Auto Reminder Toggle Card */}
        <section className="bg-[#1b1f2e]/85 backdrop-blur-md border border-[#5b3f46]/40 rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#ff4a8e]/15 text-[#ffb1c5] flex items-center justify-center shrink-0">
              <BellRing className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold text-[#dfe1f6]">
                Peringatan Automatik
              </h3>
              <p className="text-xs text-[#e3bdc5] mt-0.5">
                Hantar notifikasi 30 hari sebelum waranti tamat
              </p>
            </div>
          </div>

          <button
            id="auto-reminder-toggle"
            type="button"
            role="switch"
            aria-checked={profile.warrantyAutoReminder}
            aria-label="Peringatan Automatik"
            onClick={() =>
              updateProfileSettings({
                warrantyAutoReminder: !profile.warrantyAutoReminder,
              })
            }
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
              profile.warrantyAutoReminder ? 'bg-[#00dfc6]' : 'bg-[#303444]'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[#090e1c] shadow transition ${
                profile.warrantyAutoReminder ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </section>
      </main>

      {/* Bottom Primary CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-40 max-w-2xl mx-auto px-5 pb-4 pt-3 bg-gradient-to-t from-[#0f1321] via-[#0f1321]/95 to-transparent">
        <button
          type="button"
          onClick={() => navigate('add-warranty')}
          className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#ff4a8e] to-[#b83900] text-[#fffbff] text-sm font-semibold shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          <PlusCircle className="w-5 h-5" />
          <span>Tambah Waranti Baharu</span>
        </button>
      </div>
    </div>
  );
}
