import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  BellRing,
  ChevronRight,
  Cloud,
  HelpCircle,
  LogIn,
  LogOut,
  ReceiptText,
  Share,
  Shield,
  ShieldCheck,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSET_IMAGES } from '../data/seed';
import { CurrencyCode } from '../types';
import { formatCurrency, formatMonthShortYearMS } from '../utils/format';

export function ProfileScreen() {
  const {
    navigate,
    user,
    receipts,
    profile,
    currentMonthPrefix,
    currentMonthSpent,
    updateProfileSettings,
    resetUserCloudData,
    signInWithGoogle,
    signOutUser,
    showToast,
  } = useApp();

  const [infoModal, setInfoModal] = useState<'help' | 'privacy' | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  const cycleCurrency = async () => {
    const order: CurrencyCode[] = ['MYR', 'SGD', 'USD'];
    const next = order[(order.indexOf(profile.currency) + 1) % order.length];
    await updateProfileSettings({ currency: next });
    showToast(`Mata wang ditukar kepada ${next}`);
  };

  const currencyLabel =
    profile.currency === 'MYR'
      ? 'MYR (RM)'
      : profile.currency === 'SGD'
      ? 'SGD (S$)'
      : 'USD (US$)';

  return (
    <div className="min-h-screen relative flex flex-col pb-12">
      {/* Top App Bar */}
      <header className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md shadow-xs border-b border-slate-200">
        <div className="max-w-2xl mx-auto px-5 py-2.5 flex items-center justify-between">
          <button
            type="button"
            aria-label="Kembali"
            onClick={() => navigate('home')}
            className="w-11 h-11 rounded-xl flex items-center justify-center text-slate-800 hover:bg-slate-100 active:scale-95 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display text-lg font-bold text-slate-900 tracking-tight">
            Profil &amp; Tetapan
          </h1>
          <div className="w-11 h-11" aria-hidden="true" />
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-5 py-6 flex flex-col gap-6">
        {/* User Profile Card */}
        <section className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="p-0.5 rounded-full bg-gradient-to-tr from-[#ff4799] via-[#c55002] to-[#0891b2] shadow-md shrink-0">
              <img
                src={user?.photoURL || ASSET_IMAGES.avatarAiman}
                alt={`Avatar ${user?.displayName || profile.displayName}`}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (img.src !== ASSET_IMAGES.avatarAiman) {
                    img.src = ASSET_IMAGES.avatarAiman;
                  }
                }}
                className="w-16 h-16 rounded-full object-cover bg-slate-100"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-lg font-semibold text-slate-900 truncate">
                  {user?.displayName || profile.displayName}
                </h2>
                <span className="text-xs font-semibold text-cyan-700">
                  · {user ? 'Akaun Google Disegerak' : 'Mod Tetamu'}
                </span>
              </div>
              <p className="text-xs text-slate-600 truncate mt-0.5">
                {user?.email || profile.email}
              </p>
            </div>
          </div>

          {!user ? (
            <button
              type="button"
              onClick={signInWithGoogle}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-50 border border-cyan-600 text-cyan-800 text-xs font-semibold hover:bg-cyan-100 active:scale-95 transition-all whitespace-nowrap shrink-0"
            >
              <LogIn className="w-4 h-4" />
              <span>Log Masuk Google</span>
            </button>
          ) : null}
        </section>

        {/* Quick Stats */}
        <section className="grid grid-cols-2 gap-3">
          <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-600 mb-1">
              <span className="text-xs">Jumlah Resit</span>
              <ReceiptText className="w-5 h-5 text-cyan-700" />
            </div>
            <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {receipts.length}
            </p>
          </div>

          <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-slate-600 mb-1">
              <span className="text-xs">
                {formatMonthShortYearMS(currentMonthPrefix)}
              </span>
              <Wallet className="w-5 h-5 text-pink-600" />
            </div>
            <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
              {formatCurrency(currentMonthSpent, profile.currency)}
            </p>
          </div>
        </section>

        {/* Tetapan Aplikasi */}
        <section className="flex flex-col gap-2.5">
          <h3 className="text-xs font-semibold text-slate-600 px-1">
            Tetapan Aplikasi
          </h3>
          <div className="bg-white border border-slate-200 shadow-sm rounded-2xl divide-y divide-slate-200 overflow-hidden">
            {/* Currency */}
            <button
              type="button"
              onClick={cycleCurrency}
              className="w-full px-4 py-4 flex items-center justify-between hover:bg-slate-50 transition-all text-left"
            >
              <div className="flex items-center gap-3.5">
                <ArrowLeftRight className="w-5 h-5 text-slate-500" />
                <span className="text-sm text-slate-900">Mata Wang Utama</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-cyan-700">
                  {currencyLabel}
                </span>
                <ChevronRight className="w-5 h-5 text-slate-400" />
              </div>
            </button>

            {/* Daily Reminder */}
            <div className="w-full px-4 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <BellRing className="w-5 h-5 text-slate-500" />
                <span className="text-sm text-slate-900">Peringatan Harian</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={profile.dailyReminder}
                aria-label="Peringatan Harian"
                onClick={() =>
                  updateProfileSettings({
                    dailyReminder: !profile.dailyReminder,
                  })
                }
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                  profile.dailyReminder ? 'bg-cyan-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                    profile.dailyReminder ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Cloud Backup */}
            <div className="w-full px-4 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <Cloud className="w-5 h-5 text-slate-500" />
                <div>
                  <span className="text-sm text-slate-900 block">
                    Sandaran Awan
                  </span>
                  <span className="text-[11px] text-slate-600">
                    {user
                      ? 'Aktif dengan akaun Google anda'
                      : 'Log masuk Google untuk sandaran automatik'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={Boolean(user) || profile.cloudBackup}
                aria-label="Sandaran Awan"
                onClick={async () => {
                  if (!user) {
                    await signInWithGoogle();
                  } else {
                    await updateProfileSettings({
                      cloudBackup: !profile.cloudBackup,
                    });
                  }
                }}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                  user || profile.cloudBackup ? 'bg-cyan-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                    user || profile.cloudBackup
                      ? 'translate-x-5'
                      : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Eksport Rekod */}
            <button
              type="button"
              onClick={() => navigate('export')}
              className="w-full px-4 py-4 flex items-center justify-between hover:bg-slate-50 transition-all text-left"
            >
              <div className="flex items-center gap-3.5">
                <Share className="w-5 h-5 text-slate-500" />
                <span className="text-sm text-slate-900">
                  Eksport Rekod (CSV / PDF)
                </span>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400" />
            </button>

            {/* Peringatan Waranti */}
            <button
              type="button"
              onClick={() => navigate('warranties')}
              className="w-full px-4 py-4 flex items-center justify-between hover:bg-slate-50 transition-all text-left"
            >
              <div className="flex items-center gap-3.5">
                <ShieldCheck className="w-5 h-5 text-slate-500" />
                <span className="text-sm text-slate-900">
                  Peringatan Waranti
                </span>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400" />
            </button>

            {/* Tetapan Bajet Bulanan */}
            <button
              type="button"
              onClick={() => navigate('budget')}
              className="w-full px-4 py-4 flex items-center justify-between hover:bg-slate-50 transition-all text-left"
            >
              <div className="flex items-center gap-3.5">
                <Wallet className="w-5 h-5 text-slate-500" />
                <span className="text-sm text-slate-900">
                  Tetapan Bajet Bulanan
                </span>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400" />
            </button>
          </div>
        </section>

        {/* Lain-lain */}
        <section className="flex flex-col gap-2.5">
          <h3 className="text-xs font-semibold text-slate-600 px-1">Lain-lain</h3>
          <div className="bg-white border border-slate-200 shadow-sm rounded-2xl divide-y divide-slate-200 overflow-hidden">
            <button
              type="button"
              onClick={() => setInfoModal('help')}
              className="w-full px-4 py-4 flex items-center justify-between hover:bg-slate-50 transition-all text-left"
            >
              <div className="flex items-center gap-3.5">
                <HelpCircle className="w-5 h-5 text-slate-500" />
                <span className="text-sm text-slate-900">Pusat Bantuan</span>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400" />
            </button>
            <button
              type="button"
              onClick={() => setInfoModal('privacy')}
              className="w-full px-4 py-4 flex items-center justify-between hover:bg-slate-50 transition-all text-left"
            >
              <div className="flex items-center gap-3.5">
                <Shield className="w-5 h-5 text-slate-500" />
                <span className="text-sm text-slate-900">Dasar Privasi</span>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400" />
            </button>
          </div>
        </section>

        {/* Bottom Log Out / Cloud Reset Actions */}
        <section className="pt-2 flex flex-col items-center gap-3">
          {user && !confirmReset && (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full py-3 px-4 rounded-xl bg-white border border-slate-200 hover:border-red-300 hover:bg-red-50/50 active:scale-[0.99] transition-all flex items-center justify-center gap-2 text-red-700 text-xs font-semibold"
            >
              <Trash2 className="w-4 h-4" />
              <span>Kosongkan Rekod Awan</span>
            </button>
          )}

          {user && confirmReset && (
            <div className="w-full rounded-xl bg-red-50 border border-red-200 p-3.5 space-y-2.5">
              <p className="text-xs font-medium text-red-800 text-center">
                Padam semua rekod resit dan waranti dalam akaun Google anda?
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={resetting}
                  onClick={() => setConfirmReset(false)}
                  className="py-2 px-3 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={resetting}
                  onClick={async () => {
                    setResetting(true);
                    try {
                      await resetUserCloudData();
                      setConfirmReset(false);
                    } finally {
                      setResetting(false);
                    }
                  }}
                  className="py-2 px-3 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-60"
                >
                  {resetting ? 'Memadam...' : 'Ya, Kosongkan'}
                </button>
              </div>
            </div>
          )}

          <div className="w-full p-[1.5px] rounded-xl bg-gradient-to-r from-[#ff4799] to-[#c55002]">
            <button
              type="button"
              onClick={() => {
                if (user) {
                  signOutUser();
                } else {
                  signInWithGoogle();
                }
              }}
              className="w-full py-3 px-4 rounded-[10.5px] bg-white hover:bg-pink-50 active:scale-[0.99] transition-all flex items-center justify-center gap-2 text-slate-900 text-sm font-semibold"
            >
              {user ? (
                <>
                  <LogOut className="w-5 h-5 text-pink-600" />
                  <span>Log Keluar</span>
                </>
              ) : (
                <>
                  <LogIn className="w-5 h-5 text-cyan-700" />
                  <span>Log Masuk dengan Google</span>
                </>
              )}
            </button>
          </div>
          <p className="text-xs text-slate-500">Malasdahni</p>
        </section>
      </main>

      {/* Help / Privacy Modal */}
      {infoModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-5">
          <div className="max-w-md w-full rounded-2xl bg-white border border-slate-200 shadow-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {infoModal === 'help' ? 'Pusat Bantuan' : 'Dasar Privasi'}
              </h2>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {infoModal === 'help'
                ? 'Gunakan butang Imbas Resit di skrin utama untuk menangkap gambar atau memuat naik resit. Malasdahni akan membaca nama kedai, tarikh, jumlah, dan senarai item secara automatik.'
                : 'Semua rekod resit, bajet bulanan, dan waranti anda disimpan secara peribadi. Apabila anda log masuk dengan Google, data anda disegerakkan secara selamat ke pangkalan data awan milik anda sahaja.'}
            </p>
            <button
              type="button"
              onClick={() => setInfoModal(null)}
              className="w-full py-2.5 rounded-xl bg-cyan-700 text-white text-sm font-bold hover:bg-cyan-800 transition-colors"
            >
              Faham
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
