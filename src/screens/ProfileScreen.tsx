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
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSET_IMAGES } from '../data/seed';
import { CurrencyCode } from '../types';
import { formatCurrency } from '../utils/format';

export function ProfileScreen() {
  const {
    navigate,
    user,
    receipts,
    profile,
    monthlySpent,
    updateProfileSettings,
    signInWithGoogle,
    signOutUser,
    showToast,
  } = useApp();

  const [infoModal, setInfoModal] = useState<'help' | 'privacy' | null>(null);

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
      <header className="sticky top-0 z-50 w-full bg-[#211d2e]/85 backdrop-blur-md shadow-lg shadow-[#0f0c1c]/40 border-b border-[#5a3f48]/25">
        <div className="max-w-2xl mx-auto px-5 py-2.5 flex items-center justify-between">
          <button
            type="button"
            aria-label="Kembali"
            onClick={() => navigate('home')}
            className="w-11 h-11 rounded-xl flex items-center justify-center text-[#e6dff7] hover:bg-[#2b2839] active:scale-95 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display text-lg font-bold text-[#e6dff7] tracking-tight">
            Profil &amp; Tetapan
          </h1>
          <div className="w-11 h-11" aria-hidden="true" />
        </div>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-5 py-6 flex flex-col gap-6">
        {/* User Profile Card */}
        <section className="bg-[#211d2e]/80 backdrop-blur-xl border border-[#5a3f48]/35 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="p-0.5 rounded-full bg-gradient-to-tr from-[#ff4799] via-[#c55002] to-[#00dbe9] shadow-[0_0_20px_rgba(255,71,153,0.3)] shrink-0">
              <img
                src={user?.photoURL || ASSET_IMAGES.avatarAiman}
                alt={`Avatar ${user?.displayName || profile.displayName}`}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-full object-cover bg-[#0f0c1c]"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-lg font-semibold text-[#e6dff7] truncate">
                  {user?.displayName || profile.displayName}
                </h2>
                <span className="text-xs font-semibold text-[#00dbe9]">
                  · {user ? 'Disegerak Awan' : 'Ahli Aktif'}
                </span>
              </div>
              <p className="text-xs text-[#e2bdc7] truncate mt-0.5">
                {user?.email || profile.email}
              </p>
            </div>
          </div>

          {!user ? (
            <button
              type="button"
              onClick={signInWithGoogle}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#00dbe9]/15 border border-[#00dbe9] text-[#00dbe9] text-xs font-semibold hover:bg-[#00dbe9]/25 active:scale-95 transition-all whitespace-nowrap shrink-0"
            >
              <LogIn className="w-4 h-4" />
              <span>Log Masuk Google</span>
            </button>
          ) : null}
        </section>

        {/* Quick Stats */}
        <section className="grid grid-cols-2 gap-3">
          <div className="bg-[#211d2e]/80 backdrop-blur-xl border border-[#5a3f48]/35 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#e2bdc7] mb-1">
              <span className="text-xs">Jumlah Resit</span>
              <ReceiptText className="w-5 h-5 text-[#00dbe9]" />
            </div>
            <p className="font-display text-2xl font-bold text-[#e6dff7] tabular-nums">
              {receipts.length}
            </p>
          </div>

          <div className="bg-[#211d2e]/80 backdrop-blur-xl border border-[#5a3f48]/35 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#e2bdc7] mb-1">
              <span className="text-xs">Bulan Ini</span>
              <Wallet className="w-5 h-5 text-[#ffb0c9]" />
            </div>
            <p className="font-display text-2xl font-bold text-[#e6dff7] tabular-nums">
              {formatCurrency(monthlySpent, profile.currency)}
            </p>
          </div>
        </section>

        {/* Tetapan Aplikasi */}
        <section className="flex flex-col gap-2.5">
          <h3 className="text-xs font-semibold text-[#e2bdc7] px-1">
            Tetapan Aplikasi
          </h3>
          <div className="bg-[#211d2e]/80 backdrop-blur-xl border border-[#5a3f48]/35 rounded-2xl divide-y divide-[#5a3f48]/25 overflow-hidden">
            {/* Currency */}
            <button
              type="button"
              onClick={cycleCurrency}
              className="w-full px-4 py-4 flex items-center justify-between hover:bg-[#2b2839]/60 transition-all text-left"
            >
              <div className="flex items-center gap-3.5">
                <ArrowLeftRight className="w-5 h-5 text-[#e2bdc7]" />
                <span className="text-sm text-[#e6dff7]">Mata Wang Utama</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-[#00dbe9]">
                  {currencyLabel}
                </span>
                <ChevronRight className="w-5 h-5 text-[#e2bdc7]" />
              </div>
            </button>

            {/* Daily Reminder */}
            <div className="w-full px-4 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <BellRing className="w-5 h-5 text-[#e2bdc7]" />
                <span className="text-sm text-[#e6dff7]">Peringatan Harian</span>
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
                  profile.dailyReminder
                    ? 'bg-[#00dbe9] neon-cyan-glow'
                    : 'bg-[#363244]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full shadow transition duration-200 ${
                    profile.dailyReminder
                      ? 'translate-x-5 bg-[#00363a]'
                      : 'translate-x-0 bg-[#e2bdc7]'
                  }`}
                />
              </button>
            </div>

            {/* Cloud Backup */}
            <div className="w-full px-4 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3.5">
                <Cloud className="w-5 h-5 text-[#e2bdc7]" />
                <div>
                  <span className="text-sm text-[#e6dff7] block">
                    Sandaran Awan
                  </span>
                  <span className="text-[11px] text-[#e2bdc7]">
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
                  user || profile.cloudBackup
                    ? 'bg-[#00dbe9] neon-cyan-glow'
                    : 'bg-[#363244]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full shadow transition duration-200 ${
                    user || profile.cloudBackup
                      ? 'translate-x-5 bg-[#00363a]'
                      : 'translate-x-0 bg-[#e2bdc7]'
                  }`}
                />
              </button>
            </div>

            {/* Eksport Rekod */}
            <button
              type="button"
              onClick={() => navigate('export')}
              className="w-full px-4 py-4 flex items-center justify-between hover:bg-[#2b2839]/60 transition-all text-left"
            >
              <div className="flex items-center gap-3.5">
                <Share className="w-5 h-5 text-[#e2bdc7]" />
                <span className="text-sm text-[#e6dff7]">
                  Eksport Rekod (CSV / PDF)
                </span>
              </div>
              <ChevronRight className="w-5 h-5 text-[#e2bdc7]" />
            </button>

            {/* Peringatan Waranti */}
            <button
              type="button"
              onClick={() => navigate('warranties')}
              className="w-full px-4 py-4 flex items-center justify-between hover:bg-[#2b2839]/60 transition-all text-left"
            >
              <div className="flex items-center gap-3.5">
                <ShieldCheck className="w-5 h-5 text-[#e2bdc7]" />
                <span className="text-sm text-[#e6dff7]">
                  Peringatan Waranti
                </span>
              </div>
              <ChevronRight className="w-5 h-5 text-[#e2bdc7]" />
            </button>

            {/* Tetapan Bajet Bulanan */}
            <button
              type="button"
              onClick={() => navigate('budget')}
              className="w-full px-4 py-4 flex items-center justify-between hover:bg-[#2b2839]/60 transition-all text-left"
            >
              <div className="flex items-center gap-3.5">
                <Wallet className="w-5 h-5 text-[#e2bdc7]" />
                <span className="text-sm text-[#e6dff7]">
                  Tetapan Bajet Bulanan
                </span>
              </div>
              <ChevronRight className="w-5 h-5 text-[#e2bdc7]" />
            </button>
          </div>
        </section>

        {/* Lain-lain */}
        <section className="flex flex-col gap-2.5">
          <h3 className="text-xs font-semibold text-[#e2bdc7] px-1">Lain-lain</h3>
          <div className="bg-[#211d2e]/80 backdrop-blur-xl border border-[#5a3f48]/35 rounded-2xl divide-y divide-[#5a3f48]/25 overflow-hidden">
            <button
              type="button"
              onClick={() => setInfoModal('help')}
              className="w-full px-4 py-4 flex items-center justify-between hover:bg-[#2b2839]/60 transition-all text-left"
            >
              <div className="flex items-center gap-3.5">
                <HelpCircle className="w-5 h-5 text-[#e2bdc7]" />
                <span className="text-sm text-[#e6dff7]">Pusat Bantuan</span>
              </div>
              <ChevronRight className="w-5 h-5 text-[#e2bdc7]" />
            </button>
            <button
              type="button"
              onClick={() => setInfoModal('privacy')}
              className="w-full px-4 py-4 flex items-center justify-between hover:bg-[#2b2839]/60 transition-all text-left"
            >
              <div className="flex items-center gap-3.5">
                <Shield className="w-5 h-5 text-[#e2bdc7]" />
                <span className="text-sm text-[#e6dff7]">Dasar Privasi</span>
              </div>
              <ChevronRight className="w-5 h-5 text-[#e2bdc7]" />
            </button>
          </div>
        </section>

        {/* Bottom Log Out / Account Action */}
        <section className="pt-2 flex flex-col items-center gap-3">
          <div className="w-full p-[1.5px] rounded-xl bg-gradient-to-r from-[#ff4799] to-[#c55002]">
            <button
              type="button"
              onClick={() => {
                if (user) {
                  signOutUser();
                } else {
                  showToast('Sesi tetamu tempatan aktif');
                }
              }}
              className="w-full py-3 px-4 rounded-[10.5px] bg-[#211d2e]/95 hover:bg-[#2b2839] active:scale-[0.99] transition-all flex items-center justify-center gap-2 text-[#e6dff7] text-sm font-semibold"
            >
              <LogOut className="w-5 h-5 text-[#ffb0c9]" />
              <span>Log Keluar</span>
            </button>
          </div>
          <p className="text-xs text-[#e2bdc7]/70">Malasdahni</p>
        </section>
      </main>

      {/* Help / Privacy Modal */}
      {infoModal && (
        <div className="fixed inset-0 z-50 bg-[#0f0c1c]/80 backdrop-blur-sm flex items-center justify-center p-5">
          <div className="max-w-md w-full rounded-2xl bg-[#211d2e] border border-[#00dbe9]/45 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#e6dff7]">
                {infoModal === 'help' ? 'Pusat Bantuan' : 'Dasar Privasi'}
              </h2>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="p-1.5 rounded-lg text-[#e2bdc7] hover:text-[#e6dff7]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[#e2bdc7] leading-relaxed">
              {infoModal === 'help'
                ? 'Gunakan butang Imbas Resit di skrin utama untuk menangkap gambar atau memuat naik resit. Malasdahni akan membaca nama kedai, tarikh, jumlah, dan senarai item secara automatik.'
                : 'Semua rekod resit, bajet bulanan, dan waranti anda disimpan secara peribadi. Apabila anda log masuk dengan Google, data anda disegerakkan secara selamat ke pangkalan data awan milik anda sahaja.'}
            </p>
            <button
              type="button"
              onClick={() => setInfoModal(null)}
              className="w-full py-2.5 rounded-xl bg-[#00dbe9] text-[#00363a] text-sm font-bold"
            >
              Faham
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
