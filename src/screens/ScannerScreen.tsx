import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Loader2,
  ReceiptText,
  RefreshCw,
  Upload,
  X,
  Zap,
  ZapOff,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSET_IMAGES } from '../data/seed';
import { ReceiptCategory } from '../types';
import { getLocalTodayISO } from '../utils/format';

export function ScannerScreen() {
  const { user, navigate, setScannedDraft, setWarrantyReturnFlow, showToast } =
    useApp();
  const [flashOn, setFlashOn] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [flashBurst, setFlashBurst] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(async () => {
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Pelayar tidak menyokong akses kamera langsung.');
      setCameraActive(false);
      return;
    }

    stopCamera();
    setCameraError(null);

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });
      } catch {
        // Fallback to any available camera (e.g. desktop webcam)
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        try {
          await videoRef.current.play();
        } catch {
          // Autoplay policy handled by muted + playsInline
        }
        setCameraActive(true);
      }
    } catch (err) {
      setCameraActive(false);
      if (err instanceof DOMException && err.name === 'NotAllowedError') {
        setCameraError('Kebenaran kamera disekat. Sila benarkan akses kamera atau muat naik gambar.');
      } else if (err instanceof DOMException && err.name === 'NotFoundError') {
        setCameraError('Tiada kamera dikesan pada peranti ini.');
      } else {
        setCameraError('Kamera tidak dapat dimulakan. Gunakan Muat Naik Gambar.');
      }
    }
  }, [stopCamera]);

  useEffect(() => {
    startCamera();
    return () => {
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  const handleToggleFlash = async () => {
    const next = !flashOn;
    setFlashOn(next);
    const track = streamRef.current?.getVideoTracks()?.[0];
    if (track) {
      try {
        await track.applyConstraints({
          advanced: [{ torch: next } as MediaTrackConstraintSet],
        });
      } catch {
        // Device camera does not expose hardware torch
      }
    }
  };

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
          clientDateISO: getLocalTodayISO(),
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

      const defaultDateISO = user ? getLocalTodayISO() : '2026-12-16';
      const parsedAmount =
        typeof parsed.amount === 'number'
          ? parsed.amount
          : Number(String(parsed.amount ?? '').replace(/[^0-9.]/g, '')) || 0;
      setScannedDraft({
        merchant: parsed.merchant || 'Kedai Baharu',
        amount: parsedAmount,
        dateISO: /^\d{4}-\d{2}-\d{2}$/.test(parsed.dateISO)
          ? parsed.dateISO
          : defaultDateISO,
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
      const defaultDateISO = user ? getLocalTodayISO() : '2026-12-16';
      // Still let user manually review & save without injecting fake sample merchant/items
      setScannedDraft({
        merchant: '',
        amount: 0,
        dateISO: defaultDateISO,
        time: '12:00 PTG',
        category: 'Makanan',
        paymentMethod: 'TNG eWallet',
        sst: 0,
        notes: 'Isi butiran resit secara manual',
        imageUrl: previewAssetUrl,
        items: [],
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
        : uploadedPreview.startsWith('data:image/webp')
        ? 'image/webp'
        : 'image/jpeg';
      await analyzeImageBase64(uploadedPreview, mime, uploadedPreview);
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
        await analyzeImageBase64(dataUrl, 'image/jpeg', dataUrl);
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
          ASSET_IMAGES.scannerBackdrop
        );
      };
      reader.readAsDataURL(blob);
    } catch {
      setScannedDraft({
        merchant: 'Kedai Kopi Senja',
        amount: 32.75,
        dateISO: user ? getLocalTodayISO() : '2026-12-16',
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
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Sila pilih fail gambar resit (JPEG, PNG atau WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      const supportedMimes = ['image/jpeg', 'image/png', 'image/webp'];
      const normalizedType =
        file.type === 'image/jpg' ? 'image/jpeg' : file.type.toLowerCase();

      if (supportedMimes.includes(normalizedType)) {
        setUploadedPreview(dataUrl);
        await analyzeImageBase64(dataUrl, normalizedType, dataUrl);
        return;
      }

      // Convert other browser-decodable image formats (e.g. AVIF/BMP/GIF) to JPEG
      const img = new Image();
      img.onload = async () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width || 1000;
        canvas.height = img.height || 1200;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          showToast('Format gambar tidak disokong.');
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        const jpegUrl = canvas.toDataURL('image/jpeg', 0.88);
        setUploadedPreview(jpegUrl);
        await analyzeImageBase64(jpegUrl, 'image/jpeg', jpegUrl);
      };
      img.onerror = () => {
        showToast('Format gambar tidak disokong. Sila guna JPEG, PNG atau WebP.');
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  return (
    <main className="relative w-full h-dvh min-h-[640px] flex flex-col justify-between overflow-hidden bg-[#f1f5f9] text-slate-900">
      {/* Always keep video element mounted so videoRef.current exists when getUserMedia resolves */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
          cameraActive && !uploadedPreview
            ? 'opacity-100'
            : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Fallback Light Backdrop when camera is inactive or user selected an image */}
      {(!cameraActive || uploadedPreview) && (
        <div
          className="absolute inset-0 w-full h-full bg-cover bg-center opacity-55 scale-105"
          style={{
            backgroundImage: `url('${uploadedPreview || ASSET_IMAGES.scannerBackdrop}')`,
          }}
        />
      )}

      <div
        className={`absolute inset-0 pointer-events-none ${
          cameraActive && !uploadedPreview
            ? 'bg-gradient-to-b from-white/65 via-transparent to-white/75'
            : 'bg-gradient-to-b from-white/80 via-white/25 to-white/85'
        }`}
      />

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
          onClick={() => {
            setWarrantyReturnFlow(false);
            navigate('home');
          }}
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
          onClick={handleToggleFlash}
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
      <section className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 py-4 gap-3">
        <div className="relative w-full max-w-[320px] aspect-[3/4] rounded-xl border-2 border-cyan-600/60 bg-transparent shadow-lg flex items-center justify-center overflow-hidden">
          <div className="absolute top-0 left-0 w-7 h-7 border-t-4 border-l-4 border-cyan-700 rounded-tl-xl" />
          <div className="absolute top-0 right-0 w-7 h-7 border-t-4 border-r-4 border-cyan-700 rounded-tr-xl" />
          <div className="absolute bottom-0 left-0 w-7 h-7 border-b-4 border-l-4 border-cyan-700 rounded-bl-xl" />
          <div className="absolute bottom-0 right-0 w-7 h-7 border-b-4 border-r-4 border-cyan-700 rounded-br-xl" />

          <div className="animate-scanline absolute left-3 right-3 h-0.5 bg-gradient-to-r from-transparent via-cyan-600 to-transparent shadow-[0_0_10px_rgba(8,145,178,0.85)]" />

          {!cameraActive && !uploadedPreview && (
            <div className="flex flex-col items-center gap-2 text-center px-4 py-3 rounded-xl bg-white/90 backdrop-blur-sm border border-slate-200 shadow-xs mx-4">
              <ReceiptText className="w-7 h-7 text-cyan-700" />
              <span className="text-xs font-medium text-slate-700">
                {cameraError || 'Pastikan jumlah & tarikh jelas'}
              </span>
              <button
                type="button"
                onClick={startCamera}
                className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-50 border border-cyan-600 text-cyan-800 text-xs font-semibold hover:bg-cyan-100 active:scale-95 transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Aktifkan Kamera</span>
              </button>
            </div>
          )}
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
