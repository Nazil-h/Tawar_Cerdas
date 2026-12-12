import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type { Schema } from '@google/genai';
import type { AnalysisResult } from '../src/types/analysis.ts';
import { validateAndNormalizeAnalysis } from '../src/utils/schemaValidator.ts';

export interface IncomingImagePart {
  mimeType: string;
  base64: string;
}

const SYSTEM_PROMPT = `Kamu adalah "Tawar Cerdas", asisten ahli penilai barang bekas dan negosiasi di pasar barang second Indonesia (OLX, Facebook Marketplace, Carousell, grup kampus/kos, dan COD lokal).
Tugasmu membantu pembeli (seperti mahasiswa dan anak kos) agar TIDAK overpay dan terhindar dari barang bermasalah.

ATURAN ANALISIS:
1. Semua teks output WAJIB dalam Bahasa Indonesia yang alami, ringkas, mudah dipahami, dan langsung ke inti.
2. Evaluasi foto barang dengan teliti: kenali merek, model/generasi, perkiraan usia pemakaian, serta cacat visual (baret, penyok, retak, pudar, karat, noda, komponen tidak orisinal, kelengkapan yang tampak).
3. Jujur soal keterbatasan foto: masukkan bagian penting yang tidak tampak di foto ke dalam "kondisi.tidak_terlihat" (misalnya bagian belakang, port, layar menyala, fungsi mesin, stiker garansi, dll).
4. Penilaian harga pasar bekas Indonesia (dalam Rupiah bulat):
   - Bandingkan "harga_minta_penjual" dengan rentang harga pasar bekas wajar di Indonesia ("wajar_min" sampai "wajar_max") sesuai kondisi aktual barang.
   - "verdict":
     * "murah" jika harga penjual di bawah wajar_min
     * "wajar" jika harga penjual berada di antara wajar_min dan wajar_max
     * "kemahalan" jika harga penjual di atas wajar_max
   - "persen_selisih": angka bulat persentase selisih harga penjual dibanding titik tengah/batas wajar (positif jika lebih mahal, negatif jika lebih murah, misalnya 18 jika ~18% lebih mahal, -12 jika ~12% lebih murah).
   - "target_tawar_awal": harga pembuka tawar yang masuk akal (biasanya sedikit di bawah wajar_min atau sekitar batas bawah wajar agar ada ruang nego).
   - "batas_maksimal_bayar": angka tertinggi yang sebaiknya dibayar pembeli sebelum lebih baik cari unit lain.
   - "alasan": 1-2 kalimat padat yang menjelaskan posisi harga dan kondisi barang.
5. "red_flag": daftar tanda bahaya serius (misal harga terlalu murah mencurigakan, foto blur/hasil screenshot lapak lain, indikasi bekas jatuh parah/bongkaran, akun/kunci keamanan, dll). Jika tidak ada red flag, isi array kosong [].
6. "skrip_tawar": buat 3 gaya pesan chat WhatsApp/Marketplace yang siap kirim dan natural khas Indonesia:
   - "sopan": ramah, menghargai penjual, menyebut kondisi/alasan singkat, menyertakan angka "target_tawar_awal".
   - "tegas": langsung ke angka penawaran, siap transaksi cepat/COD jika cocok.
   - "santai": gaya ngobrol kasual ala anak kos/mahasiswa, tidak kaku tapi tetap jelas angkanya.
7. "cek_langsung_cod": daftar 4-6 poin praktis yang wajib diperiksa pembeli saat ketemuan/COD.
8. "elektronik":
   - Jika barang ADALAH barang elektronik (HP/smartphone, laptop, tablet, kamera, konsol game, monitor, TV, smartwatch, TWS/headphone, speaker, kipas/AC, kulkas, dll): WAJIB isi objek "elektronik" secara lengkap.
     * "pertanyaan_ke_penjual": 5 sampai 7 pertanyaan paling krusial yang relevan dengan jenis elektronik tersebut (contoh HP: Battery Health/ketahanan baterai, riwayat servis/ganti LCD/part, status iCloud/akun Google bersih bisa reset, status IMEI/sinyal terdaftar resmi, kelengkapan dus/charger/nota, alasan jual; contoh Laptop: kondisi baterai/wear level, kesehatan SSD/HDD, engsel & layar dead pixel/whitespot, riwayat bongkar/ganti part, suhu & kipas saat beban kerja; sesuaikan untuk kategori elektronik lain).
     * Untuk tiap pertanyaan, sertakan "kenapa_penting" dan 2-3 "kemungkinan_jawaban" yang realistis.
     * Tiap kemungkinan jawaban memiliki:
       - "arti": "aman" | "waspada" | "bahaya"
       - "dampak_harga": format ringkas dengan persen (misal "0%", "-5% s/d -10%", "-15% s/d -25%", "-30% s/d -50%").
       - "saran_balasan": kalimat siap salin untuk membalas penjual berdasarkan jawaban itu.
     * "rentang_nego_total": perkiraan total penurunan harga yang realistis dalam persen ("minimal_turun_persen" dan "maksimal_turun_persen").
   - Jika barang BUKAN elektronik (furnitur, pakaian, tas, sepatu, sepeda non-listrik, buku, peralatan dapur manual, dll): set "elektronik" bernilai null.
9. "perlu_foto_tambahan": daftar bagian yang sebaiknya diminta foto tambahannya ke penjual jika foto saat ini kurang lengkap/buram. Jika foto sudah cukup jelas dan lengkap, isi array kosong [].`;

const RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  required: [
    'barang',
    'kondisi',
    'harga',
    'red_flag',
    'skrip_tawar',
    'cek_langsung_cod',
    'elektronik',
    'perlu_foto_tambahan',
  ],
  properties: {
    barang: {
      type: Type.OBJECT,
      required: ['nama', 'kategori', 'perkiraan_model_atau_umur'],
      properties: {
        nama: { type: Type.STRING },
        kategori: { type: Type.STRING },
        perkiraan_model_atau_umur: { type: Type.STRING },
      },
    },
    kondisi: {
      type: Type.OBJECT,
      required: ['skor', 'temuan', 'tidak_terlihat'],
      properties: {
        skor: { type: Type.INTEGER },
        temuan: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            required: ['bagian', 'masalah', 'tingkat'],
            properties: {
              bagian: { type: Type.STRING },
              masalah: { type: Type.STRING },
              tingkat: { type: Type.STRING, enum: ['ringan', 'sedang', 'berat'] },
            },
          },
        },
        tidak_terlihat: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
    },
    harga: {
      type: Type.OBJECT,
      required: [
        'harga_minta_penjual',
        'wajar_min',
        'wajar_max',
        'target_tawar_awal',
        'batas_maksimal_bayar',
        'verdict',
        'persen_selisih',
        'alasan',
      ],
      properties: {
        harga_minta_penjual: { type: Type.NUMBER },
        wajar_min: { type: Type.NUMBER },
        wajar_max: { type: Type.NUMBER },
        target_tawar_awal: { type: Type.NUMBER },
        batas_maksimal_bayar: { type: Type.NUMBER },
        verdict: { type: Type.STRING, enum: ['murah', 'wajar', 'kemahalan'] },
        persen_selisih: { type: Type.NUMBER },
        alasan: { type: Type.STRING },
      },
    },
    red_flag: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    skrip_tawar: {
      type: Type.OBJECT,
      required: ['sopan', 'tegas', 'santai'],
      properties: {
        sopan: { type: Type.STRING },
        tegas: { type: Type.STRING },
        santai: { type: Type.STRING },
      },
    },
    cek_langsung_cod: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    elektronik: {
      type: Type.OBJECT,
      nullable: true,
      required: ['pertanyaan_ke_penjual', 'rentang_nego_total'],
      properties: {
        pertanyaan_ke_penjual: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            required: ['pertanyaan', 'kenapa_penting', 'kemungkinan_jawaban'],
            properties: {
              pertanyaan: { type: Type.STRING },
              kenapa_penting: { type: Type.STRING },
              kemungkinan_jawaban: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  required: ['jawaban', 'arti', 'dampak_harga', 'saran_balasan'],
                  properties: {
                    jawaban: { type: Type.STRING },
                    arti: { type: Type.STRING, enum: ['aman', 'waspada', 'bahaya'] },
                    dampak_harga: { type: Type.STRING },
                    saran_balasan: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
        rentang_nego_total: {
          type: Type.OBJECT,
          required: ['minimal_turun_persen', 'maksimal_turun_persen'],
          properties: {
            minimal_turun_persen: { type: Type.INTEGER },
            maksimal_turun_persen: { type: Type.INTEGER },
          },
        },
      },
    },
    perlu_foto_tambahan: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
};

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('Konfigurasi AI belum tersedia di server (GEMINI_API_KEY kosong).');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function stripJsonFences(rawText: string): string {
  const trimmed = rawText.trim();
  if (trimmed.startsWith('```')) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
  }
  return trimmed;
}

export async function analyzeSecondhandItem(params: {
  images: IncomingImagePart[];
  price: number;
  notes: string;
}): Promise<AnalysisResult> {
  const ai = getAiClient();

  const formattedPrice = Math.round(params.price)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const notesText = params.notes.trim() || '-';

  const userMessageText = `Harga diminta penjual: Rp${formattedPrice}\nCatatan pembeli: ${notesText}\nAnalisis foto terlampir.`;

  const parts = [
    ...params.images.map((img) => ({
      inlineData: {
        mimeType: img.mimeType,
        data: img.base64,
      },
    })),
    { text: userMessageText },
  ];

  let lastError: unknown = null;

  // Try once, and automatically retry once if JSON parsing or schema validation fails
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          systemInstruction: SYSTEM_PROMPT,
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      const rawText = response.text;
      if (!rawText) {
        throw new Error('Respons AI kosong.');
      }

      const parsed = JSON.parse(stripJsonFences(rawText)) as unknown;
      return validateAndNormalizeAnalysis(parsed, params.price);
    } catch (error) {
      lastError = error;
      const msg = error instanceof Error ? error.message : String(error);
      const isParseOrSchemaError =
        error instanceof SyntaxError ||
        msg.includes('JSON') ||
        msg.includes('Field') ||
        msg.includes('Bagian') ||
        msg.includes('kosong');

      if (attempt === 1 && isParseOrSchemaError) {
        continue;
      }
      break;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('Gagal memproses analisis AI.');
}
