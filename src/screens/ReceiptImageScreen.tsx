import React, { useState } from 'react';
import { Download, Minus, Plus, Share2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatDateLongMS } from '../utils/format';

export function ReceiptImageScreen() {
  const { selectedReceipt, profile, navigate, showToast } = useApp();
  const [zoomLevel, setZoomLevel] = useState(100);

  if (!selectedReceipt) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = selectedReceipt.imageUrl;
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
    <div className="bg-[#0f0c1c] text-[#e6dff7] min-h-screen flex flex-col justify-between overflow-hidden select-none relative">
      {/* Ambient Glows */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-[#ff4799]/15 blur-3xl" />
        <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-[#00dbe9]/15 blur-3xl" />
      </div>

      {/* Top Overlay Bar */}
      <header className="fixed top-0 left-0 right-0 z-30 bg-[#211d2e]/80 backdrop-blur-md px-5 py-3 flex items-center justify-between border-b border-[#5a3f48]/25">
        <button
          id="btn-close"
          type="button"
          aria-label="Tutup"
          onClick={() => navigate('receipt-detail')}
          className="w-11 h-11 rounded-full bg-[#2b2839]/90 border border-[#00dbe9]/45 flex items-center justify-center text-[#e6dff7] hover:border-[#00dbe9] hover:text-[#00dbe9] active:scale-95 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center px-2 min-w-0">
          <h1 className="font-display text-base font-semibold text-[#e6dff7] tracking-tight truncate max-w-[220px] sm:max-w-md">
            {selectedReceipt.merchant} · {formatDateLongMS(selectedReceipt.dateISO)}
          </h1>
          <span className="text-xs font-medium text-[#00dbe9] tabular-nums">
            Resit Digital · {formatCurrency(selectedReceipt.amount, profile.currency)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="btn-top-download"
            type="button"
            aria-label="Muat Turun"
            onClick={handleDownload}
            className="w-11 h-11 rounded-full bg-[#2b2839]/90 border border-[#5a3f48]/45 flex items-center justify-center text-[#e6dff7] hover:border-[#00dbe9] hover:text-[#00dbe9] active:scale-95 transition-all"
          >
            <Download className="w-5 h-5" />
          </button>
          <button
            id="btn-top-share"
            type="button"
            aria-label="Kongsi"
            onClick={handleShare}
            className="w-11 h-11 rounded-full bg-[#2b2839]/90 border border-[#5a3f48]/45 flex items-center justify-center text-[#e6dff7] hover:border-[#00dbe9] hover:text-[#00dbe9] active:scale-95 transition-all"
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
          className="relative max-w-md w-full rounded-xl border border-[#00dbe9]/70 neon-cyan-glow bg-[#1c192a]/70 p-1.5 transition-transform duration-200 ease-out origin-center"
        >
          {/* Corner Accents */}
          <div className="pointer-events-none absolute -top-1 -left-1 w-4 h-4 border-t-2 border-l-2 border-[#00dbe9] rounded-tl-sm" />
          <div className="pointer-events-none absolute -top-1 -right-1 w-4 h-4 border-t-2 border-r-2 border-[#00dbe9] rounded-tr-sm" />
          <div className="pointer-events-none absolute -bottom-1 -left-1 w-4 h-4 border-b-2 border-l-2 border-[#00dbe9] rounded-bl-sm" />
          <div className="pointer-events-none absolute -bottom-1 -right-1 w-4 h-4 border-b-2 border-r-2 border-[#00dbe9] rounded-br-sm" />
          <img
            id="receipt-image"
            src={selectedReceipt.imageUrl}
            alt={`Gambar resit ${selectedReceipt.merchant}`}
            referrerPolicy="no-referrer"
            className="w-full max-h-[548px] object-contain rounded-lg bg-[#211d2e]"
          />
        </div>
      </main>

      {/* Bottom Overlay Bar */}
      <footer className="fixed bottom-0 left-0 right-0 z-30 bg-[#211d2e]/85 backdrop-blur-lg px-5 py-4 flex flex-col gap-3 border-t border-[#5a3f48]/25">
        <div className="flex items-center justify-center">
          <div className="inline-flex items-center gap-2 bg-[#2b2839]/85 border border-[#00dbe9]/35 rounded-full px-2 py-1 backdrop-blur-md">
            <button
              id="btn-zoom-out"
              type="button"
              aria-label="Zum Keluar"
              onClick={() => setZoomLevel((z) => Math.max(50, z - 25))}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#e6dff7] hover:bg-[#3a3749] hover:text-[#00dbe9] active:scale-95 transition-all"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span
              id="zoom-label"
              className="text-xs font-semibold text-[#00dbe9] min-w-[3.25rem] text-center tabular-nums"
            >
              {zoomLevel}%
            </span>
            <button
              id="btn-zoom-in"
              type="button"
              aria-label="Zum Masuk"
              onClick={() => setZoomLevel((z) => Math.min(200, z + 25))}
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#e6dff7] hover:bg-[#3a3749] hover:text-[#00dbe9] active:scale-95 transition-all"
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
            className="rounded-xl py-3 px-4 flex items-center justify-center gap-2 bg-gradient-to-r from-[#ff4799] to-[#c55002] text-[#fffbff] text-sm font-semibold active:scale-95 transition-all neon-pink-glow"
          >
            <Download className="w-4 h-4" />
            <span>Muat Turun</span>
          </button>
          <button
            id="btn-bottom-share"
            type="button"
            onClick={handleShare}
            className="bg-[#2b2839]/90 border border-[#00dbe9]/50 rounded-xl py-3 px-4 flex items-center justify-center gap-2 text-[#e6dff7] text-sm font-semibold hover:border-[#00dbe9] hover:text-[#00dbe9] active:scale-95 transition-all"
          >
            <Share2 className="w-4 h-4" />
            <span>Kongsi</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
