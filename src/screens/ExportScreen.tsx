import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Circle,
  Download,
  FileText,
  Image as ImageIcon,
  List,
  ReceiptText,
  Table,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatDateLongMS } from '../utils/format';

type ExportFormat = 'pdf' | 'csv';
type ExportPeriod = 'this-month' | 'last-month' | 'all';

export function ExportScreen() {
  const { navigate, receipts, profile, showToast } = useApp();
  const [format, setFormat] = useState<ExportFormat>('pdf');
  const [period, setPeriod] = useState<ExportPeriod>('this-month');
  const [includeImages, setIncludeImages] = useState(true);
  const [includeLineItems, setIncludeLineItems] = useState(true);
  const [exportStatus, setExportStatus] = useState<
    'idle' | 'generating' | 'done'
  >('idle');

  const exportReceipts = useMemo(() => {
    if (period === 'this-month') {
      return receipts.filter((r) => r.dateISO.startsWith('2026-12'));
    }
    if (period === 'last-month') {
      return receipts.filter((r) => r.dateISO.startsWith('2026-11'));
    }
    return receipts;
  }, [receipts, period]);

  const exportTotal = useMemo(
    () => exportReceipts.reduce((sum, r) => sum + Number(r.amount || 0), 0),
    [exportReceipts]
  );

  const periodLabel =
    period === 'this-month'
      ? 'Disember 2026'
      : period === 'last-month'
      ? 'November 2026'
      : 'Semua Rekod 2026';

  const handleExport = () => {
    setExportStatus('generating');

    setTimeout(() => {
      if (format === 'csv') {
        const headers = includeLineItems
          ? ['Tarikh', 'Masa', 'Kedai', 'Kategori', 'Kaedah Bayaran', 'Item', 'Jumlah (RM)', 'Nota']
          : ['Tarikh', 'Masa', 'Kedai', 'Kategori', 'Kaedah Bayaran', 'Jumlah (RM)', 'Nota'];

        const escapeCell = (val: string | number) =>
          `"${String(val).replace(/"/g, '""')}"`;

        const rows = exportReceipts.map((r) => {
          const itemStr = r.items
            .map((i) => `${i.name} (RM ${i.price.toFixed(2)})`)
            .join('; ');
          return includeLineItems
            ? [
                r.dateISO,
                r.time,
                r.merchant,
                r.category,
                r.paymentMethod,
                itemStr,
                r.amount.toFixed(2),
                r.notes,
              ]
            : [
                r.dateISO,
                r.time,
                r.merchant,
                r.category,
                r.paymentMethod,
                r.amount.toFixed(2),
                r.notes,
              ];
        });

        const csvContent =
          '\uFEFF' +
          [headers, ...rows].map((row) => row.map(escapeCell).join(',')).join('\n');

        const blob = new Blob([csvContent], {
          type: 'text/csv;charset=utf-8;',
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `malasdahni-rekod-${period}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } else {
        // Generate clean downloadable HTML/printable PDF report
        const rowsHtml = exportReceipts
          .map(
            (r) => `
            <tr>
              <td style="padding:8px;border-bottom:1px solid #e2e8f0;">${formatDateLongMS(r.dateISO)}</td>
              <td style="padding:8px;border-bottom:1px solid #e2e8f0;"><strong>${r.merchant}</strong>${
                includeLineItems && r.items.length
                  ? `<div style="font-size:11px;color:#475569;margin-top:4px;">${r.items
                      .map((i) => `${i.name}: RM ${i.price.toFixed(2)}`)
                      .join(' · ')}</div>`
                  : ''
              }</td>
              <td style="padding:8px;border-bottom:1px solid #e2e8f0;">${r.category}</td>
              <td style="padding:8px;border-bottom:1px solid #e2e8f0;">${r.paymentMethod}</td>
              <td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:600;">RM ${r.amount.toFixed(2)}</td>
            </tr>`
          )
          .join('');

        const reportHtml = `<!doctype html>
<html lang="ms"><head><meta charset="utf-8"><title>Laporan Perbelanjaan Malasdahni — ${periodLabel}</title></head>
<body style="font-family:system-ui,sans-serif;max-width:820px;margin:32px auto;color:#0f172a;">
  <h1 style="margin-bottom:4px;">Malasdahni — Laporan Perbelanjaan</h1>
  <p style="color:#475569;margin-top:0;">Tempoh: ${periodLabel} · ${exportReceipts.length} Resit · Jumlah: ${formatCurrency(exportTotal, profile.currency)}</p>
  <table style="width:100%;border-collapse:collapse;margin-top:24px;font-size:13px;">
    <thead>
      <tr style="background:#f1f5f9;text-align:left;">
        <th style="padding:10px 8px;">Tarikh</th>
        <th style="padding:10px 8px;">Kedai &amp; Butiran</th>
        <th style="padding:10px 8px;">Kategori</th>
        <th style="padding:10px 8px;">Bayaran</th>
        <th style="padding:10px 8px;text-align:right;">Jumlah</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <p style="margin-top:24px;font-size:12px;color:#64748b;">Lampiran gambar resit: ${includeImages ? 'Disertakan' : 'Tidak disertakan'}</p>
</body></html>`;

        const blob = new Blob([reportHtml], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `malasdahni-laporan-${period}.html`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }

      setExportStatus('done');
      showToast(
        format === 'csv'
          ? 'Fail CSV berjaya dimuat turun!'
          : 'Laporan PDF/HTML berjaya dieksport!'
      );
      setTimeout(() => setExportStatus('idle'), 2000);
    }, 350);
  };

  return (
    <div className="min-h-screen flex flex-col relative pb-12">
      {/* TopAppBar */}
      <header className="sticky top-0 z-40 w-full bg-[#211d2e]/85 backdrop-blur-md shadow-sm border-b border-[#5a3f48]/25">
        <div className="max-w-xl mx-auto flex items-center justify-between px-5 py-2.5">
          <button
            type="button"
            aria-label="Kembali"
            onClick={() => navigate('profile')}
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#e6dff7] hover:bg-[#2b2839] active:scale-95 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display text-lg font-bold text-[#e6dff7] tracking-tight">
            Eksport Rekod
          </h1>
          <div className="w-11 h-11" />
        </div>
      </header>

      <main className="relative z-10 flex-1 w-full max-w-xl mx-auto px-5 pt-6 flex flex-col gap-6">
        {/* Format Selection */}
        <section aria-labelledby="format-heading" className="flex flex-col gap-2.5">
          <h2 id="format-heading" className="text-xs font-semibold text-[#e2bdc7]">
            Pilih Format Fail
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              id="card-pdf"
              type="button"
              onClick={() => setFormat('pdf')}
              className={`text-left rounded-2xl p-4 backdrop-blur-md transition-all active:scale-95 flex flex-col justify-between gap-4 ${
                format === 'pdf'
                  ? 'bg-[#211d2e]/85 border-[1.5px] border-[#00dbe9] neon-cyan-glow'
                  : 'bg-[#211d2e]/70 border border-[#5a3f48]/40 hover:bg-[#2b2839]/80'
              }`}
            >
              <div className="flex items-start justify-between w-full">
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    format === 'pdf'
                      ? 'bg-[#00dbe9]/15 text-[#00dbe9]'
                      : 'bg-[#363244] text-[#e2bdc7]'
                  }`}
                >
                  <FileText className="w-5 h-5" />
                </div>
                {format === 'pdf' ? (
                  <CheckCircle2 className="w-5 h-5 text-[#00dbe9]" />
                ) : (
                  <Circle className="w-5 h-5 text-[#5a3f48]" />
                )}
              </div>
              <div>
                <div className="font-display text-base font-semibold text-[#e6dff7]">
                  PDF
                </div>
                <p className="text-xs text-[#e2bdc7] mt-1">
                  Dokumen Lengkap dengan ringkasan &amp; gambar resit
                </p>
              </div>
            </button>

            <button
              id="card-csv"
              type="button"
              onClick={() => setFormat('csv')}
              className={`text-left rounded-2xl p-4 backdrop-blur-md transition-all active:scale-95 flex flex-col justify-between gap-4 ${
                format === 'csv'
                  ? 'bg-[#211d2e]/85 border-[1.5px] border-[#00dbe9] neon-cyan-glow'
                  : 'bg-[#211d2e]/70 border border-[#5a3f48]/40 hover:bg-[#2b2839]/80'
              }`}
            >
              <div className="flex items-start justify-between w-full">
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    format === 'csv'
                      ? 'bg-[#00dbe9]/15 text-[#00dbe9]'
                      : 'bg-[#363244] text-[#e2bdc7]'
                  }`}
                >
                  <Table className="w-5 h-5" />
                </div>
                {format === 'csv' ? (
                  <CheckCircle2 className="w-5 h-5 text-[#00dbe9]" />
                ) : (
                  <Circle className="w-5 h-5 text-[#5a3f48]" />
                )}
              </div>
              <div>
                <div className="font-display text-base font-semibold text-[#e6dff7]">
                  CSV
                </div>
                <p className="text-xs text-[#e2bdc7] mt-1">
                  Data Jadual untuk Excel / Google Sheets
                </p>
              </div>
            </button>
          </div>
        </section>

        {/* Time Period */}
        <section aria-labelledby="tempoh-heading" className="flex flex-col gap-2.5">
          <h2 id="tempoh-heading" className="text-xs font-semibold text-[#e2bdc7]">
            Tempoh Masa
          </h2>
          <div className="rounded-2xl p-4 bg-[#211d2e]/80 backdrop-blur-md border border-[#5a3f48]/35 flex flex-col gap-4">
            <div className="w-full flex items-center justify-between p-3 rounded-xl bg-[#1c192a]/85 border border-[#5a3f48]/35">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#ff4799]/15 text-[#ffb0c9] flex items-center justify-center">
                  <Calendar className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <span className="block text-[11px] text-[#e2bdc7]">
                    Julat Tarikh
                  </span>
                  <span
                    id="selected-date-label"
                    className="block font-display text-base font-semibold text-[#e6dff7]"
                  >
                    {periodLabel}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'this-month', label: 'Bulan Ini' },
                  { id: 'last-month', label: 'Bulan Lepas' },
                  { id: 'all', label: 'Semua Rekod' },
                ] as { id: ExportPeriod; label: string }[]
              ).map((item) => {
                const isActive = period === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPeriod(item.id)}
                    className={`period-chip px-4 py-2 rounded-lg text-xs font-semibold border transition-all active:scale-95 whitespace-nowrap ${
                      isActive
                        ? 'border-[#00dbe9] bg-[#00dbe9]/15 text-[#00dbe9]'
                        : 'border-[#5a3f48]/40 bg-[#1c192a] text-[#e2bdc7] hover:text-[#e6dff7]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Export Summary */}
        <section aria-label="Ringkasan Eksport">
          <div className="rounded-2xl p-4 bg-gradient-to-br from-[#2b2839]/90 to-[#211d2e]/85 backdrop-blur-md border border-[#5a3f48]/40 flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-[11px] text-[#e2bdc7]">
                Ringkasan Eksport
              </span>
              <div className="flex items-center gap-2">
                <ReceiptText className="w-5 h-5 text-[#00dbe9]" />
                <span
                  id="summary-count"
                  className="font-display text-base font-semibold text-[#e6dff7] tabular-nums"
                >
                  {exportReceipts.length} Resit
                </span>
              </div>
            </div>
            <div className="text-right flex flex-col gap-1">
              <span className="text-[11px] text-[#e2bdc7]">
                Jumlah Keseluruhan
              </span>
              <span
                id="summary-total"
                className="font-display text-2xl font-bold text-[#00dbe9] tabular-nums"
              >
                {formatCurrency(exportTotal, profile.currency)}
              </span>
            </div>
          </div>
        </section>

        {/* Extra Options */}
        <section aria-labelledby="tambahan-heading" className="flex flex-col gap-2.5">
          <h2 id="tambahan-heading" className="text-xs font-semibold text-[#e2bdc7]">
            Pilihan Tambahan
          </h2>
          <div className="rounded-2xl bg-[#211d2e]/80 backdrop-blur-md border border-[#5a3f48]/35 divide-y divide-[#5a3f48]/25">
            <label className="flex items-center justify-between p-4 cursor-pointer select-none">
              <div className="flex items-center gap-3 pr-2">
                <ImageIcon className="w-5 h-5 text-[#e2bdc7]" />
                <div>
                  <span className="block text-sm font-semibold text-[#e6dff7]">
                    Sertakan Gambar Resit
                  </span>
                  <span className="block text-xs text-[#e2bdc7]">
                    Lampirkan salinan imej asal resit
                  </span>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={includeImages}
                onClick={() => setIncludeImages((v) => !v)}
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border transition-colors ${
                  includeImages
                    ? 'bg-[#00dbe9]/30 border-[#00dbe9]'
                    : 'bg-[#363244] border-[#5a3f48]/50'
                }`}
              >
                <span
                  className={`mt-0.5 ml-0.5 w-4 h-4 rounded-full transition-transform ${
                    includeImages
                      ? 'translate-x-5 bg-[#00dbe9]'
                      : 'translate-x-0 bg-[#e2bdc7]'
                  }`}
                />
              </button>
            </label>

            <label className="flex items-center justify-between p-4 cursor-pointer select-none">
              <div className="flex items-center gap-3 pr-2">
                <List className="w-5 h-5 text-[#e2bdc7]" />
                <div>
                  <span className="block text-sm font-semibold text-[#e6dff7]">
                    Pecahan Item Terperinci
                  </span>
                  <span className="block text-xs text-[#e2bdc7]">
                    Senaraikan setiap baris item &amp; cukai
                  </span>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={includeLineItems}
                onClick={() => setIncludeLineItems((v) => !v)}
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border transition-colors ${
                  includeLineItems
                    ? 'bg-[#00dbe9]/30 border-[#00dbe9]'
                    : 'bg-[#363244] border-[#5a3f48]/50'
                }`}
              >
                <span
                  className={`mt-0.5 ml-0.5 w-4 h-4 rounded-full transition-transform ${
                    includeLineItems
                      ? 'translate-x-5 bg-[#00dbe9]'
                      : 'translate-x-0 bg-[#e2bdc7]'
                  }`}
                />
              </button>
            </label>
          </div>
        </section>

        {/* Export CTA */}
        <div className="pt-2">
          <button
            id="export-btn"
            type="button"
            disabled={exportStatus === 'generating'}
            onClick={handleExport}
            className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-[#ff4799] to-[#00dbe9] text-[#fffbff] text-sm font-semibold flex items-center justify-center gap-2 shadow-[0_8px_24px_-4px_rgba(255,71,153,0.4)] hover:opacity-95 active:scale-95 transition-all disabled:opacity-60"
          >
            <Download className="w-5 h-5" />
            <span id="export-btn-text">
              {exportStatus === 'generating'
                ? 'Menjana Fail...'
                : exportStatus === 'done'
                ? 'Fail Berjaya Dieksport!'
                : 'Eksport Sekarang'}
            </span>
          </button>
        </div>
      </main>
    </div>
  );
}
