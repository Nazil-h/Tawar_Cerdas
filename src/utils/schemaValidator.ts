import type {
  AnalysisResult,
  AnswerMeaning,
  ElektronikInfo,
  PriceVerdict,
  SeverityLevel,
} from '../types/analysis.ts';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asNonEmptyString(value: unknown, fieldName: string): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`Field "${fieldName}" harus berupa teks yang valid.`);
  }
  return value.trim();
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .map((item) => item.trim());
}

function asNumber(value: unknown, fieldName: string): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string') {
    const parsed = Number(value.replace(/[^\d.-]/g, ''));
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  throw new Error(`Field "${fieldName}" harus berupa angka.`);
}

function asSeverity(value: unknown): SeverityLevel {
  const v = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (v === 'ringan' || v === 'sedang' || v === 'berat') {
    return v;
  }
  return 'sedang';
}

function asVerdict(value: unknown): PriceVerdict {
  const v = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (v === 'murah' || v === 'wajar' || v === 'kemahalan') {
    return v;
  }
  return 'wajar';
}

function asMeaning(value: unknown): AnswerMeaning {
  const v = typeof value === 'string' ? value.trim().toLowerCase() : '';
  if (v === 'aman' || v === 'waspada' || v === 'bahaya') {
    return v;
  }
  return 'waspada';
}

function normalizeElektronik(raw: unknown): ElektronikInfo | null {
  if (raw === null || raw === undefined) {
    return null;
  }
  if (!isRecord(raw)) {
    return null;
  }

  const rawQuestions = Array.isArray(raw.pertanyaan_ke_penjual)
    ? raw.pertanyaan_ke_penjual
    : [];

  if (rawQuestions.length === 0) {
    return null;
  }

  const pertanyaan_ke_penjual = rawQuestions.map((item, idx) => {
    if (!isRecord(item)) {
      throw new Error(`Pertanyaan elektronik ke-${idx + 1} tidak valid.`);
    }
    const rawAnswers = Array.isArray(item.kemungkinan_jawaban)
      ? item.kemungkinan_jawaban
      : [];
    if (rawAnswers.length === 0) {
      throw new Error(`Kemungkinan jawaban pertanyaan ke-${idx + 1} kosong.`);
    }

    return {
      pertanyaan: asNonEmptyString(item.pertanyaan, `pertanyaan[${idx}]`),
      kenapa_penting: asNonEmptyString(item.kenapa_penting, `kenapa_penting[${idx}]`),
      kemungkinan_jawaban: rawAnswers.map((ans, aIdx) => {
        if (!isRecord(ans)) {
          throw new Error(`Jawaban ke-${aIdx + 1} pada pertanyaan ${idx + 1} tidak valid.`);
        }
        return {
          jawaban: asNonEmptyString(ans.jawaban, `jawaban[${idx}][${aIdx}]`),
          arti: asMeaning(ans.arti),
          dampak_harga:
            typeof ans.dampak_harga === 'string' && ans.dampak_harga.trim()
              ? ans.dampak_harga.trim()
              : '0%',
          saran_balasan: asNonEmptyString(ans.saran_balasan, `saran_balasan[${idx}][${aIdx}]`),
        };
      }),
    };
  });

  const rentangRaw = isRecord(raw.rentang_nego_total) ? raw.rentang_nego_total : {};
  const minDrop = Number.isFinite(Number(rentangRaw.minimal_turun_persen))
    ? Math.max(0, Math.round(Number(rentangRaw.minimal_turun_persen)))
    : 5;
  const maxDrop = Number.isFinite(Number(rentangRaw.maksimal_turun_persen))
    ? Math.max(minDrop, Math.round(Number(rentangRaw.maksimal_turun_persen)))
    : Math.max(minDrop + 5, 20);

  return {
    pertanyaan_ke_penjual,
    rentang_nego_total: {
      minimal_turun_persen: minDrop,
      maksimal_turun_persen: maxDrop,
    },
  };
}

export function validateAndNormalizeAnalysis(
  raw: unknown,
  fallbackSellerPrice?: number,
): AnalysisResult {
  if (!isRecord(raw)) {
    throw new Error('Respons AI bukan objek JSON yang valid.');
  }

  if (!isRecord(raw.barang)) {
    throw new Error('Bagian "barang" tidak ditemukan.');
  }
  if (!isRecord(raw.kondisi)) {
    throw new Error('Bagian "kondisi" tidak ditemukan.');
  }
  if (!isRecord(raw.harga)) {
    throw new Error('Bagian "harga" tidak ditemukan.');
  }
  if (!isRecord(raw.skrip_tawar)) {
    throw new Error('Bagian "skrip_tawar" tidak ditemukan.');
  }

  const rawTemuan = Array.isArray(raw.kondisi.temuan) ? raw.kondisi.temuan : [];
  const temuan = rawTemuan
    .filter(isRecord)
    .map((item) => ({
      bagian: typeof item.bagian === 'string' && item.bagian.trim() ? item.bagian.trim() : 'Umum',
      masalah:
        typeof item.masalah === 'string' && item.masalah.trim()
          ? item.masalah.trim()
          : 'Kondisi perlu dicek langsung',
      tingkat: asSeverity(item.tingkat),
    }));

  const rawSkor = asNumber(raw.kondisi.skor, 'kondisi.skor');
  const skor = Math.max(0, Math.min(100, Math.round(rawSkor)));

  const sellerPrice =
    fallbackSellerPrice && fallbackSellerPrice > 0
      ? fallbackSellerPrice
      : Math.max(0, Math.round(asNumber(raw.harga.harga_minta_penjual, 'harga.harga_minta_penjual')));

  const wajarMin = Math.max(0, Math.round(asNumber(raw.harga.wajar_min, 'harga.wajar_min')));
  const wajarMax = Math.max(
    wajarMin,
    Math.round(asNumber(raw.harga.wajar_max, 'harga.wajar_max')),
  );

  return {
    barang: {
      nama: asNonEmptyString(raw.barang.nama, 'barang.nama'),
      kategori: asNonEmptyString(raw.barang.kategori, 'barang.kategori'),
      perkiraan_model_atau_umur: asNonEmptyString(
        raw.barang.perkiraan_model_atau_umur,
        'barang.perkiraan_model_atau_umur',
      ),
    },
    kondisi: {
      skor,
      temuan,
      tidak_terlihat: asStringArray(raw.kondisi.tidak_terlihat),
    },
    harga: {
      harga_minta_penjual: sellerPrice,
      wajar_min: wajarMin,
      wajar_max: wajarMax,
      target_tawar_awal: Math.max(
        0,
        Math.round(asNumber(raw.harga.target_tawar_awal, 'harga.target_tawar_awal')),
      ),
      batas_maksimal_bayar: Math.max(
        0,
        Math.round(asNumber(raw.harga.batas_maksimal_bayar, 'harga.batas_maksimal_bayar')),
      ),
      verdict: asVerdict(raw.harga.verdict),
      persen_selisih: Math.round(asNumber(raw.harga.persen_selisih, 'harga.persen_selisih')),
      alasan: asNonEmptyString(raw.harga.alasan, 'harga.alasan'),
    },
    red_flag: asStringArray(raw.red_flag),
    skrip_tawar: {
      sopan: asNonEmptyString(raw.skrip_tawar.sopan, 'skrip_tawar.sopan'),
      tegas: asNonEmptyString(raw.skrip_tawar.tegas, 'skrip_tawar.tegas'),
      santai: asNonEmptyString(raw.skrip_tawar.santai, 'skrip_tawar.santai'),
    },
    cek_langsung_cod: asStringArray(raw.cek_langsung_cod),
    elektronik: normalizeElektronik(raw.elektronik),
    perlu_foto_tambahan: asStringArray(raw.perlu_foto_tambahan),
  };
}
