import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bell,
  BellRing,
  Check,
  Clock,
  Pencil,
  PlusCircle,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { WarrantyIcon } from '../components/CategoryIcon';
import { useApp } from '../context/AppContext';
import {
  daysRemainingFromToday,
  formatDateLongMS,
  getLocalTodayISO,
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
    updateWarranty,
    deleteWarranty,
    showToast,
  } = useApp();
  const [filter, setFilter] = useState<WarrantyFilter>('semua');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editExpiryISO, setEditExpiryISO] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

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
  const expiredCount = enrichedWarranties.filter(
    (w) => w.status === 'tamat-tempoh'
  ).length;

  const filtered = useMemo(() => {
    if (filter === 'semua') return enrichedWarranties;
    return enrichedWarranties.filter((w) => w.status === filter);
  }, [enrichedWarranties, filter]);

  const handleOpenReceipt = (e: React.MouseEvent, linkedId: string) => {
    e.preventDefault();
    const target = linkedId
      ? receipts.find((r) => r.id === linkedId)
      : undefined;
    if (target) {
      navigate('receipt-detail', { receiptId: target.id });
    } else {
      showToast('Resit pautan tidak ditemui atau telah dipadam.');
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f7fb] text-slate-900 relative pb-28">
      {/* TopAppBar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-xs">
        <div className="max-w-2xl mx-auto flex justify-between items-center w-full px-5 py-2.5">
          <button
            type="button"
            aria-label="Kembali"
            onClick={() => navigate('profile')}
            className="w-11 h-11 rounded-full flex items-center justify-center text-slate-800 hover:bg-slate-100 active:scale-95 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display text-lg font-bold tracking-tight text-slate-900">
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
            className="relative w-11 h-11 rounded-full flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-slate-900 active:scale-95 transition-all"
          >
            <Bell className="w-5 h-5" />
            {expiringSoonCount > 0 && (
              <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-[#ff4799]" />
            )}
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-5 pt-5 space-y-6">
        {/* Stat Cards */}
        <section className="grid grid-cols-2 gap-3">
          <div className="bg-white border border-cyan-600/30 shadow-sm rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="w-8 h-8 rounded-lg bg-cyan-50 text-cyan-700 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </span>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
                {activeCount}
              </p>
              <p className="text-xs font-semibold text-cyan-700 mt-0.5">
                Waranti Aktif
              </p>
              {warranties.length > 0 && (
                <p className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                  {expiredCount > 0
                    ? `${warranties.length} direkod · ${expiredCount} tamat tempoh`
                    : `${warranties.length} waranti direkod`}
                </p>
              )}
            </div>
          </div>

          <div className="bg-white border border-orange-500/30 shadow-sm rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="w-8 h-8 rounded-lg bg-orange-50 text-orange-700 flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </span>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">
                {expiringSoonCount}
              </p>
              <p className="text-xs font-semibold text-orange-700 mt-0.5">
                Akan Tamat (30 Hari)
              </p>
            </div>
          </div>
        </section>

        {warranties.length > 0 && activeCount === 0 && expiredCount > 0 && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p className="text-xs leading-relaxed">
              Semua {expiredCount} waranti yang direkod mempunyai tarikh tamat sebelum hari ini (<strong>Tamat Tempoh</strong>). Tekan ikon pensel pada kad waranti untuk mengemas kini tarikh tamat jika waranti masih aktif.
            </p>
          </div>
        )}

        {/* Filter Chips */}
        <section aria-label="Penapis Waranti">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {(
              [
                { id: 'semua', label: `Semua (${warranties.length})` },
                { id: 'aktif', label: `Aktif (${activeCount - expiringSoonCount})` },
                { id: 'akan-tamat', label: `Akan Tamat (${expiringSoonCount})` },
                { id: 'tamat-tempoh', label: `Tamat Tempoh (${expiredCount})` },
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
                      ? 'border-cyan-600 bg-cyan-50 text-cyan-800'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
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
          {filtered.length === 0 ? (
            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-8 text-center space-y-2">
              <ShieldCheck className="w-9 h-9 text-slate-400 mx-auto" />
              <p className="font-display text-base font-semibold text-slate-900">
                Tiada rekod waranti dalam kategori ini
              </p>
              <p className="text-xs text-slate-600">
                Tekan Tambah Waranti Baharu untuk mula menjejak waranti produk anda.
              </p>
            </div>
          ) : (
            filtered.map((w) => (
              <article
                key={w.id}
                className={`warranty-card bg-white border shadow-xs rounded-2xl p-4 transition-all ${
                  w.status === 'tamat-tempoh'
                    ? 'border-slate-200'
                    : w.status === 'akan-tamat'
                    ? 'border-orange-300 hover:border-orange-500'
                    : 'border-slate-200 hover:border-cyan-600/60'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`w-11 h-11 rounded-lg border flex items-center justify-center shrink-0 ${
                      w.status === 'tamat-tempoh'
                        ? 'bg-slate-100 border-slate-200 text-slate-500'
                        : w.status === 'akan-tamat'
                        ? 'bg-pink-50 border-pink-200 text-pink-600'
                        : 'bg-cyan-50 border-cyan-200 text-cyan-700'
                    }`}
                  >
                    <WarrantyIcon
                      productName={w.productName}
                      category={w.category}
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h2 className="font-display text-base font-semibold text-slate-900 truncate">
                          {w.productName}
                        </h2>
                        <p className="text-xs text-slate-600 mt-1 tabular-nums">
                          Kedai: {w.storeName} · Tamat:{' '}
                          {formatDateLongMS(w.expiryDateISO)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          aria-label={`Sunting tarikh tamat ${w.productName}`}
                          onClick={() => {
                            if (editingId === w.id) {
                              setEditingId(null);
                            } else {
                              setEditingId(w.id);
                              setEditExpiryISO(
                                w.expiryDateISO || getLocalTodayISO()
                              );
                            }
                          }}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-cyan-700 hover:bg-slate-100 transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Padam waranti ${w.productName}`}
                          onClick={() =>
                            setConfirmDeleteId(
                              confirmDeleteId === w.id ? null : w.id
                            )
                          }
                          className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {editingId === w.id && (
                      <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center gap-2">
                        <label className="text-xs font-semibold text-slate-700">
                          Tarikh Tamat:
                        </label>
                        <input
                          type="date"
                          value={editExpiryISO}
                          onChange={(e) => setEditExpiryISO(e.target.value)}
                          className="rounded-lg bg-white border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900 tabular-nums"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            if (/^\d{4}-\d{2}-\d{2}$/.test(editExpiryISO)) {
                              await updateWarranty(w.id, {
                                expiryDateISO: editExpiryISO,
                                durationLabel: 'Tersuai',
                              });
                              setEditingId(null);
                            }
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cyan-700 text-white text-xs font-semibold hover:bg-cyan-800"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Simpan
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    {confirmDeleteId === w.id && (
                      <div className="mt-3 p-2.5 rounded-xl bg-red-50 border border-red-200 flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-red-800">
                          Padam waranti ini?
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-xs font-semibold text-slate-700"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteWarranty(w.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-xs font-semibold"
                          >
                            Padam
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-slate-200">
                      <span
                        className={`text-xs font-semibold tabular-nums ${
                          w.status === 'akan-tamat'
                            ? 'text-orange-700'
                            : w.status === 'aktif'
                            ? 'text-cyan-700'
                            : 'text-slate-500'
                        }`}
                      >
                        {w.status === 'akan-tamat'
                          ? w.daysLeft === 0
                            ? 'Tamat hari ini'
                            : `Tinggal ${w.daysLeft} hari`
                          : w.status === 'aktif'
                          ? `Aktif · ${w.daysLeft} hari lagi`
                          : `Tamat Tempoh (${Math.abs(w.daysLeft)} hari lalu)`}
                      </span>

                      {w.linkedReceiptId &&
                      receipts.some((r) => r.id === w.linkedReceiptId) ? (
                        <a
                          href="#lihat-resit"
                          onClick={(e) => handleOpenReceipt(e, w.linkedReceiptId)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-700 hover:underline"
                        >
                          <span>Lihat Resit</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          Tiada resit dipautkan
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>

        {/* Auto Reminder Toggle Card */}
        <section className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-pink-50 text-pink-600 flex items-center justify-center shrink-0">
              <BellRing className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Peringatan Automatik
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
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
              profile.warrantyAutoReminder ? 'bg-cyan-600' : 'bg-slate-300'
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                profile.warrantyAutoReminder ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </section>
      </main>

      {/* Bottom Primary CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-40 max-w-2xl mx-auto px-5 pb-4 pt-3 bg-gradient-to-t from-[#f6f7fb] via-[#f6f7fb]/95 to-transparent">
        <button
          type="button"
          onClick={() => navigate('add-warranty')}
          className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#ff4799] to-[#c55002] text-white text-sm font-semibold neon-pink-glow active:scale-95 transition-all flex items-center justify-center gap-2"
        >
          <PlusCircle className="w-5 h-5" />
          <span>Tambah Waranti Baharu</span>
        </button>
      </div>
    </div>
  );
}
