import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyzeSecondhandItem } from './server/geminiAnalyzer.ts';
import type { IncomingImagePart } from './server/geminiAnalyzer.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const MAX_IMAGES = 3;
const MAX_BASE64_LENGTH = 7_500_000; // ~5 MB binary

const app = express();
app.use(express.json({ limit: '25mb' }));

app.post('/api/analyze', async (req, res) => {
  try {
    const body = req.body as {
      images?: unknown;
      price?: unknown;
      notes?: unknown;
    };

    if (!Array.isArray(body.images) || body.images.length === 0 || body.images.length > MAX_IMAGES) {
      res.status(400).json({
        error: 'Unggah minimal 1 dan maksimal 3 foto barang yang ingin dianalisis.',
      });
      return;
    }

    const numericPrice = typeof body.price === 'number' ? body.price : Number(body.price);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      res.status(400).json({
        error: 'Masukkan harga yang diminta penjual dengan angka yang valid.',
      });
      return;
    }

    const validatedImages: IncomingImagePart[] = [];
    for (const item of body.images) {
      if (
        typeof item !== 'object' ||
        item === null ||
        typeof (item as { mimeType?: unknown }).mimeType !== 'string' ||
        typeof (item as { base64?: unknown }).base64 !== 'string'
      ) {
        res.status(400).json({
          error: 'Format foto tidak valid. Pastikan file berupa gambar JPG, PNG, atau WEBP.',
        });
        return;
      }

      const mimeType = (item as { mimeType: string }).mimeType.trim();
      const base64 = (item as { base64: string }).base64.trim();

      if (!mimeType.toLowerCase().startsWith('image/') || !base64) {
        res.status(400).json({
          error: 'Hanya file gambar yang diperbolehkan.',
        });
        return;
      }

      if (base64.length > MAX_BASE64_LENGTH) {
        res.status(400).json({
          error: 'Ukuran salah satu foto melebihi 5 MB. Gunakan foto yang lebih kecil.',
        });
        return;
      }

      validatedImages.push({ mimeType, base64 });
    }

    const notes = typeof body.notes === 'string' ? body.notes.slice(0, 1000) : '';

    const result = await analyzeSecondhandItem({
      images: validatedImages,
      price: Math.round(numericPrice),
      notes,
    });

    res.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Terjadi kesalahan pada server.';
    console.error('[/api/analyze] Error:', message);

    const isConfigError = message.includes('GEMINI_API_KEY');
    const isJsonError =
      error instanceof SyntaxError ||
      message.includes('JSON') ||
      message.includes('Field') ||
      message.includes('Bagian');

    res.status(isConfigError ? 500 : 502).json({
      error: isConfigError
        ? 'Layanan analisis AI belum dikonfigurasi. Periksa GEMINI_API_KEY di server.'
        : isJsonError
          ? 'Hasil analisis AI tidak dapat dibaca dengan benar. Silakan coba analisis ulang.'
          : 'Gagal menganalisis barang saat ini. Periksa koneksi lalu coba lagi.',
    });
  }
});

async function startServer() {
  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        next();
        return;
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Tawar Cerdas server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
