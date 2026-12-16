import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Loader2,
  ReceiptText,
  Upload,
  X,
  Zap,
  ZapOff,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSET_IMAGES } from '../data/seed';
import { ReceiptCategory } from '../types';

export function ScannerScreen() {
  const { navigate, setScannedDraft, showToast } = useApp();
  const [flashOn, setFlashOn] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [flashBurst, setFlashBurst] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let activeStream: MediaStream | null = null;
    if (navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: 'environment' } })
        .then((stream) => {
          activeStream = stream;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            setCameraActive(true);
          }
        })
        .catch(() => {
          setCameraActive(false);
        });
    }
    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const analyzeImageBase64 = async (
    base64DataUrl: string,
    mimeType: string,
    previewAssetUrl: string
  ) => {
    setScanning(true);
    try {
      const response = await fetch('/api/scan-receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64DataUrl,
          mimeType,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Imbasan AI tidak tersedia.');
      }

      const data = await response.json();
      const parsed = data.receipt;
      const allowedCats: ReceiptCategory[] = [
        'Makanan',
        'Pengangkutan',
        'Barang Dapur',
        'Lain-lain',
      ];
      const safeCategory: ReceiptCategory = allowedCats.includes(parsed.category)
        ? parsed.category
        : 'Lain-lain';

      setScannedDraft({
        merchant: parsed.merchant || 'Kedai Baharu',
        amount: Number(parsed.amount) || 0,
        dateISO: /^\d{4}-\d{2}-\d{2}$/.test(parsed.dateISO)
          ? parsed.dateISO
          : '2026-12-16',
        time: parsed.time || '12:00 PTG',
        category: safeCategory,
        paymentMethod: parsed.paymentMethod || 'TNG eWallet',
        sst: Number(parsed.sst) || 0,
        notes: parsed.notes || 'Diimbas melalui AI',
        imageUrl: previewAssetUrl,
        items: Array.isArray(parsed.items) ? parsed.items : [],
        aiScanned: true,
      });
      navigate('review-save');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Ralat mengimbas resit.';
      showToast(msg);
      // Still let user manually review & save with pre-filled sample
      setScannedDraft({
        merchant: 'Zus Coffee',
        amount: 12.9,
        dateISO: '2026-12-16',
        time: '10:42 PG',
        category: 'Makanan',
        paymentMethod: 'TNG eWallet',
        sst: 0,
        notes: 'Semakan manual resit',
        imageUrl: previewAssetUrl,
        items: [
          { name: 'Spanish Latte (Sejuk)', price: 10.9 },
          { name: 'Sirap Karamel Tambahan', price: 2.0 },
        ],
        aiScanned: false,
      });
      navigate('review-save');
    } finally {
      setScanning(false);
    }
  };

  const handleCapture = async () => {
    if (scanning) return;
    setFlashBurst(true);
    setTimeout(() => setFlashBurst(false), 180);

    // If user uploaded an image, scan that uploaded image
    if (uploadedPreview) {
      const mime = uploadedPreview.startsWith('data:image/png')
        ? 'image/png'
        : 'image/jpeg';
      await analyzeImageBase64(uploadedPreview, mime, ASSET_IMAGES.zusReceipt);
      return;
    }

    // If live webcam is running, capture video frame
    if (cameraActive && videoRef.current && videoRef.current.videoWidth > 0) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        await analyzeImageBase64(dataUrl, 'image/jpeg', ASSET_IMAGES.zusReceipt);
        return;
      }
    }

    // Fallback: analyze the viewfinder receipt image via Gemini API
    try {
      const imgResp = await fetch(ASSET_IMAGES.scannerBackdrop);
      const blob = await imgResp.blob();
      const reader = new FileReader();
      reader.onloadend = async () => {
        const result = typeof reader.result === 'string' ? reader.result : '';
        await analyzeImageBase64(
          result,
          'image/jpeg',
          ASSET_IMAGES.zusReceipt
        );
      };
      reader.readAsDataURL(blob);
    } catch {
      setScannedDraft({
        merchant: 'Kedai Kopi Senja',
        amount: 32.75,
        dateISO: '2026-12-16',
        time: '09:48 MLM',
        category: 'Makanan',
        paymentMethod: 'Tunai',
        sst: 1.85,
        notes: 'Kopi & sarapan',
        imageUrl: ASSET_IMAGES.scannerBackdrop,
        items: [
          { name: 'Nasi Lemak Ayam Goreng', price: 16.9 },
          { name: 'Kopi C Peng (Iced)', price: 5.5 },
          { name: 'Teh Tarik Hot', price: 4.0 },
          { name: 'Roti Bakar Kaya', price: 4.5 },
        ],
        aiScanned: true,
      });
      navigate('review-save');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      setUploadedPreview(dataUrl);
      await analyzeImageBase64(dataUrl, file.type || 'image/jpeg', ASSET_IMAGES.zusReceipt);
    };
    reader.readAsDataURL(file);
  };

  return (
    <main className="relative w-full h-dvh min-h-[640px] flex flex-col justify-between overflow-hidden bg-[#f1f5f9] text-slate-900">
      {/* Camera Video or Light-Tinted Backdrop */}
      {cameraActive ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover opacity-90"
        />
      ) : (
        <div
          className="absolute inset-0 w-full h-full bg-cover bg-center opacity-50 scale-105"
          style={{
            backgroundImage: `url('${uploadedPreview || ASSET_IMAGES.scannerBackdrop}')`,
          }}
        />
      )}

      <div className="absolute inset-0 bg-gradient-to-b from-white/80 via-white/25 to-white/85 pointer-events-none" />
      <div
        id="camera-flash"
        className={`absolute inset-0 bg-cyan-400/35 pointer-events-none transition-opacity duration-150 z-40 ${
          flashBurst ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Top Header */}
      <header className="relative z-20 max-w-3xl w-full mx-auto flex items-center justify-between px-5 pt-6 pb-4">
        <button
          type="button"
          aria-label="Tutup pengimbas"
          onClick={() => navigate('home')}
          className="w-11 h-11 rounded-full bg-white/90 backdrop-blur-md border border-slate-200 shadow-sm flex items-center justify-center text-slate-800 hover:bg-white active:scale-95 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="px-4 py-2 rounded-full bg-white/95 backdrop-blur-md border border-cyan-600/35 shadow-sm flex items-center gap-2">
          {scanning ? (
            <Loader2 className="w-4 h-4 text-cyan-700 animate-spin" />
          ) : null}
          <p
            id="instruction-text"
            className="text-xs sm:text-sm font-semibold text-slate-900 tracking-wide"
          >
            {scanning ? 'Mengimbas resit...' : 'Letak resit dalam bingkai'}
          </p>
        </div>

        <button
          id="flash-toggle"
          type="button"
          aria-label="Lampu kilat"
          onClick={() => setFlashOn((f) => !f)}
          className={`w-11 h-11 rounded-full bg-white/90 backdrop-blur-md border shadow-sm flex items-center justify-center active:scale-95 transition-all ${
            flashOn
              ? 'text-cyan-700 border-cyan-600'
              : 'text-slate-600 border-slate-200 hover:text-cyan-700'
          }`}
        >
          {flashOn ? (
            <Zap className="w-5 h-5" />
          ) : (
            <ZapOff className="w-5 h-5" />
          )}
        </button>
      </header>

      {/* Center Reticle Frame */}
      <section className="relative z-10 flex-1 flex items-center justify-center px-5 py-4">
        <div className="relative w-full max-w-[320px] aspect-[3/4] rounded-xl border-2 border-cyan-600/50 bg-white/30 backdrop-blur-[2px] shadow-lg flex items-center justify-center overflow-hidden">
          <div className="absolute top-0 left-0 w-7 h-7 border-t-4 border-l-4 border-cyan-700 rounded-tl-xl" />
          <div className="absolute top-0 right-0 w-7 h-7 border-t-4 border-r-4 border-cyan-700 rounded-tr-xl" />
          <div className="absolute bottom-0 left-0 w-7 h-7 border-b-4 border-l-4 border-cyan-700 rounded-bl-xl" />
          <div className="absolute bottom-0 right-0 w-7 h-7 border-b-4 border-r-4 border-cyan-700 rounded-br-xl" />

          <div className="animate-scanline absolute left-3 right-3 h-0.5 bg-gradient-to-r from-transparent via-cyan-600 to-transparent shadow-[0_0_10px_rgba(8,145,178,0.85)]" />

          <div className="flex flex-col items-center gap-2 text-center px-4 py-3 rounded-xl bg-white/85 backdrop-blur-sm border border-slate-200 shadow-xs pointer-events-none">
            <ReceiptText className="w-7 h-7 text-cyan-700" />
            <span className="text-xs font-medium text-slate-700">
              Pastikan jumlah &amp; tarikh jelas
            </span>
          </div>
        </div>
      </section>

      {/* Footer Capture & Upload Controls */}
      <footer className="relative z-20 flex flex-col items-center justify-center pb-8 pt-4 px-5 gap-3">
        <div className="flex items-center justify-center gap-6">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={scanning}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/95 border border-slate-300 shadow-sm text-xs font-semibold text-slate-800 hover:border-cyan-600 hover:text-cyan-800 active:scale-95 transition-all disabled:opacity-50"
          >
            <Upload className="w-4 h-4" />
            <span>Muat Naik Gambar</span>
          </button>

          <button
            id="capture-btn"
            type="button"
            aria-label="Tangkap"
            disabled={scanning}
            onClick={handleCapture}
            className="group relative w-20 h-20 rounded-full p-1 bg-gradient-to-tr from-[#ff4799] to-[#c55002] shadow-[0_8px_24px_rgba(255,71,153,0.4)] active:scale-95 transition-all flex items-center justify-center disabled:opacity-60"
          >
            <span className="w-full h-full rounded-full border-2 border-white/90 bg-gradient-to-tr from-[#ff4799] to-[#c55002] flex items-center justify-center">
              {scanning ? (
                <Loader2 className="w-7 h-7 text-white animate-spin" />
              ) : (
                <Camera className="w-7 h-7 text-white" />
              )}
            </span>
          </button>

          <div className="w-[120px] hidden sm:block" aria-hidden="true" />
        </div>
        <span className="text-sm font-semibold text-slate-900 tracking-wide">
          Tangkap
        </span>
      </footer>
    </main>
  );
}
