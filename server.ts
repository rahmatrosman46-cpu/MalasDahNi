import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10mb' }));

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/scan-receipt', async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error: 'GEMINI_API_KEY tidak dikonfigurasi pada pelayan.',
      });
      return;
    }

    const { imageBase64, mimeType } = req.body ?? {};
    if (
      typeof imageBase64 !== 'string' ||
      imageBase64.length < 20 ||
      typeof mimeType !== 'string' ||
      !ALLOWED_MIME_TYPES.has(mimeType.toLowerCase())
    ) {
      res.status(400).json({
        error: 'Sila muat naik fail gambar resit yang sah (JPEG, PNG, atau WebP).',
      });
      return;
    }

    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
    const normalizedMime =
      mimeType.toLowerCase() === 'image/jpg' ? 'image/jpeg' : mimeType.toLowerCase();

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      store: false,
      system_instruction:
        'Anda ialah sistem OCR resit Malaysia yang tepat. Ekstrak butiran daripada gambar resit dalam Bahasa Melayu/Inggeris. ' +
        'Pilih kategori daripada tepat satu pilihan ini: "Makanan", "Pengangkutan", "Barang Dapur", atau "Lain-lain". ' +
        'Gunakan format tarikh ISO YYYY-MM-DD jika dapat dibaca, atau tarikh hari ini jika tiada.',
      input: [
        {
          type: 'image',
          mime_type: normalizedMime,
          data: cleanBase64,
        },
        {
          type: 'text',
          text: 'Ekstrak nama kedai, jumlah keseluruhan (RM), tarikh, masa, kategori, kaedah bayaran, cukai SST, senarai item, dan nota ringkas daripada resit ini.',
        },
      ],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            merchant: { type: 'string', description: 'Nama kedai atau peniaga' },
            amount: { type: 'number', description: 'Jumlah keseluruhan dibayar dalam RM' },
            dateISO: { type: 'string', description: 'Tarikh resit dalam format YYYY-MM-DD' },
            time: { type: 'string', description: 'Masa transaksi contoh 10:42 PG' },
            category: {
              type: 'string',
              enum: ['Makanan', 'Pengangkutan', 'Barang Dapur', 'Lain-lain'],
              description: 'Kategori perbelanjaan',
            },
            paymentMethod: { type: 'string', description: 'Kaedah bayaran seperti TNG eWallet, Kad Kredit, Tunai' },
            sst: { type: 'number', description: 'Jumlah caj SST atau cukai dalam RM' },
            notes: { type: 'string', description: 'Ringkasan ringkas pembelian' },
            items: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  price: { type: 'number' },
                },
                required: ['name', 'price'],
              },
            },
          },
          required: ['merchant', 'amount', 'dateISO', 'category', 'items'],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({
        error: 'Tiada hasil imbasan diterima daripada model AI.',
      });
      return;
    }

    const parsed = JSON.parse(rawText);
    res.json({ receipt: parsed });
  } catch (err) {
    console.error('Receipt scan error:', err);
    const message =
      err instanceof Error ? err.message : 'Gagal mengimbas resit dengan AI.';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Malasdahni server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
