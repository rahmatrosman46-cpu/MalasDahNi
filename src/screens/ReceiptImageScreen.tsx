import React, { useEffect, useState } from 'react';
import { Download, Minus, Plus, Share2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatDateLongMS } from '../utils/format';
import { getLocalReceiptImage } from '../utils/image';

export function ReceiptImageScreen() {
  const { selectedReceipt, profile, navigate, showToast } = useApp();
  const [zoomLevel, setZoomLevel] = useState(100);
  const [localHighResUrl, setLocalHighResUrl] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLocalHighResUrl(null);
    if (!selectedReceipt?.id) return;
    getLocalReceiptImage(selectedReceipt.id).then((cached) => {
      if (active && cached) setLocalHighResUrl(cached);
    });
    return () => {
      active = false;
    };
  }, [selectedReceipt?.id, selectedReceipt?.imageUrl]);

  if (!selectedReceipt) {
    return (
      <div className="min-h-screen bg-[#f6f7fb] flex flex-col items-center justify-center p-6 gap-4">
        <p className="text-base font-semibold text-slate-900">
          Tiada resit dipilih
        </p>
        <button
          type="button"
          onClick={() => navigate('records')}
          className="px-5 py-2.5 rounded-lg bg-cyan-50 border border-cyan-600 text-cyan-800 text-sm font-semibold"
        >
          Kembali ke Rekod
        </button>
      </div>
    );
  }

  const displayImageUrl = localHighResUrl || selectedReceipt.imageUrl;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = displayImageUrl;
    link.download = `resit-${selectedReceipt.merchant
      .toLowerCase()
      .replace(/\s+/g, '-')}-${selectedReceipt.dateISO}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Resit dimuat turun ke peranti');
  };

  const handleShare = async () => {
    const summary = `Resit ${selectedReceipt.merchant} (${formatDateLongMS(
      selectedReceipt.dateISO
    )}) — ${formatCurrency(selectedReceipt.amount, profile.currency)}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Resit ${selectedReceipt.merchant}`,
          text: summary,
        });
        showToast('Resit berjaya dikongsi');
        return;
      } catch {
        // user cancelled or unsupported
      }
    }

    try {
      await navigator.clipboard.writeText(summary);
      showToast('Maklumat resit disalin ke papan keratan');
    } catch {
      showToast('Pautan resit sedia untuk dikongsi');
    }
  };

  return (
    <div className="bg-[#f1f5f9] text-slate-900 min-h-screen flex flex-col justify-between overflow-hidden select-none relative">
      {/* Subtle Light Ambient Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#ff4799]/10 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-[#06b6d4]/10 blur-3xl" />
      </div>

      {/* Top Overlay Bar */}
      <header className="fixed top-0 left-0 right-0 z-30 bg-white/90 backdrop-blur-md px-5 py-3 flex items-center justify-between border-b border-slate-200 shadow-xs">
        <button
          id="btn-close"
          type="button"
          aria-label="Tutup"
          onClick={() => navigate('receipt-detail')}
          className="w-11 h-11 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center text-slate-800 hover:border-cyan-700 hover:text-cyan-800 active:scale-95 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center px-2 min-w-0">
          <h1 className="font-display text-base font-semibold text-slate-900 tracking-tight truncate max-w-[220px] sm:max-w-md">
            {selectedReceipt.merchant} · {formatDateLongMS(selectedReceipt.dateISO)}
          </h1>
          <span className="text-xs font-semibold text-cyan-700 tabular-nums">
            Resit Digital · {formatCurrency(selectedReceipt.amount, profile.currency)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="btn-top-download"
            type="button"
            aria-label="Muat Turun"
            onClick={handleDownload}
            className="w-11 h-11 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center text-slate-800 hover:border-cyan-700 hover:text-cyan-800 active:scale-95 transition-all"
          >
            <Download className="w-5 h-5" />
          </button>
          <button
            id="btn-top-share"
            type="button"
            aria-label="Kongsi"
            onClick={handleShare}
            className="w-11 h-11 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center text-slate-800 hover:border-cyan-700 hover:text-cyan-800 active:scale-95 transition-all"
          >
            <Share2 className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Center Receipt Image Viewer */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-5 pt-24 pb-40 overflow-auto">
        <div
          id="receipt-frame"
          style={{ transform: `scale(${zoomLevel / 100})` }}
          className="relative max-w-md w-full rounded-xl border border-cyan-600/50 shadow-xl bg-white p-1.5 transition-transform duration-200 ease-out origin-center"
        >
          {/* Corner Accents */}
          <div className="pointer-events-none absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-cyan-700 rounded-tl-sm" />
          <div className="pointer-events-none absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-cyan-700 rounded-tr-sm" />
          <div className="pointer-events-none absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-cyan-700 rounded-bl-sm" />
          <div className="pointer-events-none absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-cyan-700 rounded-br-sm" />
          <img
            id="receipt-image"
            src={displayImageUrl}
            alt={`Gambar resit ${selectedReceipt.merchant}`}
            referrerPolicy="no-referrer"
            className="w-full max-h-[548px] object-contain rounded-lg bg-slate-50"
          />
        </div>
      </main>

      {/* Bottom Overlay Bar */}
      <footer className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-lg px-5 py-4 flex flex-col gap-3 border-t border-slate-200 shadow-[0_-4px_16px_rgba(15,23,42,0.06)]">
        <div className="flex items-center justify-center">
          <div className="inline-flex items-center gap-2 bg-slate-100 border border-slate-300 rounded-full px-2 py-1">
            <button
              id="btn-zoom-out"
              type="button"
              aria-label="Zum Keluar"
              onClick={() => setZoomLevel((z) => Math.max(50, z - 25))}
              className="w-9 h-9 rounded-full flex items-center justify-center text-slate-700 hover:bg-white hover:text-cyan-800 active:scale-95 transition-all"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span
              id="zoom-label"
              className="text-xs font-semibold text-cyan-800 min-w-[3.25rem] text-center tabular-nums"
            >
              {zoomLevel}%
            </span>
            <button
              id="btn-zoom-in"
              type="button"
              aria-label="Zum Masuk"
              onClick={() => setZoomLevel((z) => Math.min(200, z + 25))}
              className="w-9 h-9 rounded-full flex items-center justify-center text-slate-700 hover:bg-white hover:text-cyan-800 active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 max-w-md w-full mx-auto">
          <button
            id="btn-bottom-download"
            type="button"
            onClick={handleDownload}
            className="rounded-xl py-3 px-4 flex items-center justify-center gap-2 bg-gradient-to-r from-[#ff4799] to-[#c55002] text-white text-sm font-semibold active:scale-95 transition-all neon-pink-glow"
          >
            <Download className="w-4 h-4" />
            <span>Muat Turun</span>
          </button>
          <button
            id="btn-bottom-share"
            type="button"
            onClick={handleShare}
            className="bg-white border border-cyan-600/60 rounded-xl py-3 px-4 flex items-center justify-center gap-2 text-cyan-800 text-sm font-semibold hover:bg-cyan-50 active:scale-95 transition-all"
          >
            <Share2 className="w-4 h-4" />
            <span>Kongsi</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
