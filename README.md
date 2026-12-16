# Malasdahni

**Malasdahni** ialah aplikasi web pengurusan resit pintar, pemantauan perbelanjaan, tetapan bajet bulanan, dan peringatan waranti dalam Bahasa Melayu. Dibina menggunakan React, TypeScript, Tailwind CSS, Express, Gemini AI OCR, dan Firebase Firestore.

---

## Pautan Aplikasi (Link URL)

- **Aplikasi Langsung (Shared App URL)**: [https://ais-pre-eyjmjjrtjcdadqnvkuqz6l-1020239733128.asia-east1.run.app](https://ais-pre-eyjmjjrtjcdadqnvkuqz6l-1020239733128.asia-east1.run.app)
- **Persekitaran Pembangunan (Development URL)**: [https://ais-dev-eyjmjjrtjcdadqnvkuqz6l-1020239733128.asia-east1.run.app](https://ais-dev-eyjmjjrtjcdadqnvkuqz6l-1020239733128.asia-east1.run.app)

---

## Tujuan Aplikasi (Purpose)

**Malasdahni** direka untuk memudahkan pengguna di Malaysia merekod dan mengurus resit harian tanpa perlu menaip butiran secara manual satu per satu. Dengan menggabungkan imbasan resit berkuasa AI, penjejakan bajet bulanan, analitik visual, dan peringatan tarikh luput waranti dalam satu aplikasi mod cerah yang ringkas, pengguna dapat:

- Mengelakkan resit fizikal hilang atau pudar dengan menyimpannya secara digital.
- Mengawal aliran tunai bulanan dan menerima amaran awal sebelum melebihi had bajet.
- Memantau tempoh waranti barangan elektronik dan perkakasan rumah berserta pautan terus ke resit pembelian asal.
- Menyegerakkan rekod merentas peranti secara selamat apabila log masuk menggunakan akaun Google.

---

## Cara Penggunaan (How to Use)

1. **Lihat Ringkasan Utama**: Buka aplikasi untuk melihat jumlah perbelanjaan bulan semasa, kemajuan bajet bulanan, dan senarai resit terkini.
2. **Imbas atau Muat Naik Resit**:
   - Tekan butang **Imbas Resit** di bar atas atau butang terapung di bawah.
   - Halakan kamera kepada resit dan tekan **Tangkap**, atau tekan **Muat Naik Gambar** untuk memilih imej resit (JPEG, PNG, atau WebP).
   - AI akan mengekstrak nama kedai, tarikh, jumlah, cukai SST, kategori, dan senarai item secara automatik.
3. **Semak & Simpan**: Ubah suai sebarang maklumat atau tambah item pada skrin **Semak Resit**, kemudian tekan **Simpan Rekod**.
4. **Urus Rekod & Paparan Resit**:
   - Pergi ke **Rekod** untuk mencari transaksi mengikut nama kedai, kategori, atau nota.
   - Ketik mana-mana resit untuk melihat butiran penuh, menyunting, memadam, atau mengetik gambar kecil resit untuk mod zum skrin penuh, muat turun, dan kongsi.
5. **Pantau Analisis & Bajet**:
   - Buka **Analisis** untuk menapis tempoh (*Minggu Ini*, *Bulan Ini*, *Tahun Ini*, atau *Tersuai*), melihat carta pecahan kategori, trend mingguan, dan 3 kedai tertinggi.
   - Buka **Bajet** untuk melaraskan had keseluruhan bulanan, had mengikut kategori, dan amaran 80% / melebihi had.
6. **Jejak Waranti & Eksport Data**:
   - Buka **Waranti** untuk memantau produk yang masih aktif atau akan tamat dalam masa 30 hari, atau tambah waranti baharu dan pautkan terus kepada resit sedia ada.
   - Pergi ke **Profil & Tetapan** untuk log masuk dengan Google bagi sandaran awan Firestore, menukar mata wang (`MYR`, `SGD`, `USD`), atau mengeksport rekod ke format **CSV** / **PDF (HTML)**.

---

## Ciri-Ciri Utama

- **Ringkasan Belanja & Bajet Bulanan**: Paparan jumlah perbelanjaan semasa, baki bajet bulanan, bar kemajuan status (*Terkawal*, *Hampir Had*, *Melebihi Had*), dan had khusus mengikut kategori (*Makanan*, *Pengangkutan*, *Barang Dapur*, *Lain-lain*).
- **Pengimbas Resit AI (Kamera & Muat Naik)**: Tangkap gambar resit melalui kamera atau muat naik imej (JPEG/PNG/WebP) untuk mengekstrak nama kedai, tarikh, masa, jumlah keseluruhan, cukai SST, kaedah bayaran, kategori, dan senarai item secara automatik melalui pelayan `/api/scan-receipt`.
- **Semak, Sunting & Simpan Rekod**: Kemas kini butiran resit atau item sebelum disimpan, serta kebolehan menyunting dan memadam rekod sedia ada.
- **Rekod Penuh & Carian Pintar**: Senarai transaksi dikelompokkan mengikut tarikh dengan penapis kategori dan carian segera mengikut kedai, kategori, atau nota.
- **Paparan Gambar Resit Skrin Penuh**: Pratonton resit dengan kawalan zum (50%–200%), muat turun imej, dan kongsi butiran resit.
- **Analisis & Carta Perbelanjaan**: Carta donat pecahan kategori, graf trend mingguan, purata perbelanjaan harian, penapis tempoh (*Minggu Ini*, *Bulan Ini*, *Tahun Ini*, *Tersuai*), dan senarai 3 kedai perbelanjaan tertinggi.
- **Peringatan Waranti**: Jejaki tempoh sah waranti produk elektronik, perkakasan rumah, dan gajet, pautkan resit asal, dan terima penanda status (*Aktif*, *Akan Tamat*, *Tamat Tempoh*).
- **Eksport Rekod (CSV & Laporan HTML/PDF)**: Jana dan muat turun rekod transaksi sebagai fail CSV (serasi dengan Excel & Google Sheets) atau laporan dokumen boleh cetak.
- **Penyegerakan Awan Firebase & Mod Tempatan**: Berfungsi serta-merta dalam mod tetamu tempatan (`localStorage`) dan boleh disegerakkan secara masa nyata ke Firebase Firestore apabila log masuk menggunakan Google.

---

## Teknologi Digunakan

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide React
- **Backend**: Node.js, Express, Vite Middleware (`tsx`)
- **AI / OCR**: `@google/genai` (dipanggil secara eksklusif di bahagian pelayan)
- **Pangkalan Data & Pengesahan**: Firebase Authentication (Google Sign-In) & Cloud Firestore

---

## Pemasangan & Menjalankan Aplikasi

### 1. Klon Repositori & Pasang Kebergantungan

```bash
git clone <URL_REPOSITORI_ANDA>
cd <NAMA_FOLDER>
npm install
```

### 2. Konfigurasi Pemboleh Ubah Persekitaran

Salin fail `.env.example` kepada `.env` dan isi kunci API anda:

```bash
cp .env.example .env
```

Pemboleh ubah yang diperlukan:

- `GEMINI_API_KEY` — Kunci API Gemini untuk ciri pengimbas resit AI di `/api/scan-receipt`.
- `APP_URL` — URL hos aplikasi (pilihan untuk persekitaran pengeluaran).

> **Penting:** Pastikan fail `firebase-applet-config.json` mengandungi konfigurasi projek Firebase anda sebelum menjalankan aplikasi dengan penyegerakan awan.

### 3. Jalankan Pelayan Pembangunan

```bash
npm run dev
```

Aplikasi akan berjalan di `http://localhost:3000`.

### 4. Bina Untuk Pengeluaran

```bash
npm run build
npm start
```

---

## Skrip Tersedia

| Skrip | Penerangan |
| :--- | :--- |
| `npm run dev` | Menjalankan pelayan Express bersama Vite di port `3000` |
| `npm run build` | Membina aplikasi frontend ke folder `dist/` |
| `npm start` | Menjalankan pelayan pengeluaran menggunakan `server.ts` |
| `npm run lint` | Menyemak ralat jenis TypeScript (`tsc --noEmit`) |

---

## Struktur Projek

```text
├── server.ts                  # Pelayan Express + endpoint OCR /api/scan-receipt
├── firestore.rules            # Peraturan keselamatan Cloud Firestore
├── firebase-blueprint.json    # Skema koleksi data Firestore
├── index.html                 # Halaman masuk utama (Light Mode)
└── src/
    ├── App.tsx                # Penghala skrin utama & notifikasi global
    ├── index.css              # Konfigurasi tema Tailwind CSS v4
    ├── types.ts               # Definisi jenis TypeScript
    ├── context/AppContext.tsx # Pengurusan keadaan, mod tempatan & segerak Firestore
    ├── lib/firebase.ts        # Inisialisasi Firebase Auth & Firestore
    ├── data/seed.ts           # Data permulaan & aset sampel
    ├── components/            # Komponen UI boleh guna semula (navigasi, ikon, ralat)
    └── screens/               # Kesemua 12 skrin utama aplikasi
```

---

## Keselamatan

- Kunci `GEMINI_API_KEY` hanya diakses di bahagian pelayan (`server.ts`) dan tidak pernah didedahkan kepada pelayar.
- Data pengguna dalam Firestore diasingkan mengikut laluan `/users/{userId}/...` dan dilindungi oleh `firestore.rules`. Semak dan uji `firestore.rules` sebelum berkongsi aplikasi ke persekitaran pengeluaran.
