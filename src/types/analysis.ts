export type SeverityLevel = 'ringan' | 'sedang' | 'berat';
export type PriceVerdict = 'murah' | 'wajar' | 'kemahalan';
export type AnswerMeaning = 'aman' | 'waspada' | 'bahaya';

export interface BarangInfo {
  nama: string;
  kategori: string;
  perkiraan_model_atau_umur: string;
}

export interface KondisiTemuan {
  bagian: string;
  masalah: string;
  tingkat: SeverityLevel;
}

export interface KondisiInfo {
  skor: number;
  temuan: KondisiTemuan[];
  tidak_terlihat: string[];
}

export interface HargaInfo {
  harga_minta_penjual: number;
  wajar_min: number;
  wajar_max: number;
  target_tawar_awal: number;
  batas_maksimal_bayar: number;
  verdict: PriceVerdict;
  persen_selisih: number;
  alasan: string;
}

export interface SkripTawar {
  sopan: string;
  tegas: string;
  santai: string;
}

export interface KemungkinanJawaban {
  jawaban: string;
  arti: AnswerMeaning;
  dampak_harga: string;
  saran_balasan: string;
}

export interface PertanyaanPenjual {
  pertanyaan: string;
  kenapa_penting: string;
  kemungkinan_jawaban: KemungkinanJawaban[];
}

export interface RentangNegoTotal {
  minimal_turun_persen: number;
  maksimal_turun_persen: number;
}

export interface ElektronikInfo {
  pertanyaan_ke_penjual: PertanyaanPenjual[];
  rentang_nego_total: RentangNegoTotal;
}

export interface AnalysisResult {
  barang: BarangInfo;
  kondisi: KondisiInfo;
  harga: HargaInfo;
  red_flag: string[];
  skrip_tawar: SkripTawar;
  cek_langsung_cod: string[];
  elektronik: ElektronikInfo | null;
  perlu_foto_tambahan: string[];
}

export interface PhotoItem {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  dataUrl: string;
  base64: string;
}
