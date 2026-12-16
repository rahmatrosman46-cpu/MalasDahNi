import 'dotenv/config';
import crypto from 'crypto';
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

// Cache recent receipt OCR responses by image SHA-256 to avoid burning API quota on duplicate scans
const scanCache = new Map<string, Record<string, unknown>>();
const MAX_CACHE_SIZE = 50;

function getErrorStatus(err: unknown): number | undefined {
  if (!err || typeof err !== 'object') return undefined;
  const e = err as Record<string, unknown>;
  if (typeof e.status === 'number') return e.status;
  if (typeof e.statusCode === 'number') return e.statusCode;
  const msg = e.message ? String(e.message) : '';
  if (/429|too_many_requests|rate limit|resource_exhausted/i.test(msg)) return 429;
  if (/403|permission_denied/i.test(msg)) return 403;
  if (/400|api_key_invalid|invalid_argument/i.test(msg)) return 400;
  return undefined;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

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

    const { imageBase64, mimeType, clientDateISO } = req.body ?? {};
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

    const safeClientDate =
      typeof clientDateISO === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(clientDateISO)
        ? clientDateISO
        : new Date().toISOString().slice(0, 10);

    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
    const normalizedMime =
      mimeType.toLowerCase() === 'image/jpg' ? 'image/jpeg' : mimeType.toLowerCase();

    const imageHash = crypto
      .createHash('sha256')
      .update(`${normalizedMime}:${safeClientDate}:${cleanBase64}`)
      .digest('hex');

    const cached = scanCache.get(imageHash);
    if (cached) {
      res.json({ receipt: cached, cached: true });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const scanWithModel = async (
      model: 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite'
    ) => {
      return ai.interactions.create({
        model,
        store: false,
        system_instruction:
          'Anda ialah sistem OCR resit Malaysia yang tepat. Ekstrak butiran daripada gambar resit dalam Bahasa Melayu/Inggeris. ' +
          'Pilih kategori daripada tepat satu pilihan ini: "Makanan", "Pengangkutan", "Barang Dapur", atau "Lain-lain". ' +
          `Tarikh hari ini ialah ${safeClientDate}. Gunakan tarikh yang tercetak pada resit dalam format YYYY-MM-DD jika dapat dibaca, atau ${safeClientDate} jika tiada tarikh pada resit.`,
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
        generation_config: {
          thinking_level: model === 'gemini-3.5-flash-lite' ? 'minimal' : 'low',
        },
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
    };

    const modelsToTry: Array<'gemini-4-hydrogen' | 'gemini-3.5-flash-lite'> = [
      'gemini-4-hydrogen',
      'gemini-3.5-flash-lite',
    ];

    let interaction: Awaited<ReturnType<typeof scanWithModel>> | null = null;
    let lastError: unknown = null;

    for (const model of modelsToTry) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          interaction = await scanWithModel(model);
          break;
        } catch (err) {
          lastError = err;
          const status = getErrorStatus(err);
          if (status === 429) {
            if (attempt === 0) {
              await sleep(600);
              continue;
            }
            // Move to fallback model on 429
            break;
          }
          throw err;
        }
      }
      if (interaction) break;
    }

    if (!interaction) {
      throw lastError ?? new Error('Model AI tidak tersedia.');
    }

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({
        error: 'Tiada hasil imbasan diterima daripada model AI.',
      });
      return;
    }

    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    if (scanCache.size >= MAX_CACHE_SIZE) {
      const oldestKey = scanCache.keys().next().value;
      if (oldestKey) scanCache.delete(oldestKey);
    }
    scanCache.set(imageHash, parsed);

    res.json({ receipt: parsed });
  } catch (err) {
    const status = getErrorStatus(err);
    if (status === 429) {
      console.warn('Receipt scan rate limit reached (429).');
      res.status(429).json({
        code: 'rate_limit',
        error:
          'Had kuota imbasan AI harian pada pelan percuma telah dicapai. Sila isi butiran resit secara manual atau naik taraf kunci API di Settings > Secrets.',
      });
      return;
    }

    if (status === 403 || status === 400) {
      console.warn(`Receipt scan key/request error (${status}).`);
      res.status(status).json({
        error:
          'Kunci API Gemini tidak sah atau tiada kebenaran. Sila semak tetapan kunci API anda di Settings > Secrets.',
      });
      return;
    }

    const message =
      err instanceof Error ? err.message : 'Gagal mengimbas resit dengan AI.';
    console.warn('Receipt scan failed:', message);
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
