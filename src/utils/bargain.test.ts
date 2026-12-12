import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAdjustedTarget,
  calculateNegotiationRange,
  calculatePriceBarPosition,
  parsePriceImpact,
} from './bargain';
import { validateAndNormalizeAnalysis } from './schemaValidator';
import type { PertanyaanPenjual } from '../types/analysis';

test('parsePriceImpact handles percentage ranges, single percentages, and Rupiah amounts', () => {
  assert.deepEqual(parsePriceImpact('-5% s/d -10%'), { percentDelta: -7.5, fixedDelta: 0 });
  assert.deepEqual(parsePriceImpact('-15%'), { percentDelta: -15, fixedDelta: 0 });
  assert.deepEqual(parsePriceImpact('0% (harga wajar)'), { percentDelta: 0, fixedDelta: 0 });
  assert.deepEqual(parsePriceImpact('-Rp200.000'), { percentDelta: 0, fixedDelta: -200000 });
  assert.deepEqual(parsePriceImpact('-150rb'), { percentDelta: 0, fixedDelta: -150000 });
});

test('calculateAdjustedTarget updates target price and flags danger answers', () => {
  const questions: PertanyaanPenjual[] = [
    {
      pertanyaan: 'Berapa Battery Health?',
      kenapa_penting: 'Menentukan biaya ganti baterai.',
      kemungkinan_jawaban: [
        {
          jawaban: 'Di atas 85%',
          arti: 'aman',
          dampak_harga: '0%',
          saran_balasan: 'Mantap, masih aman.',
        },
        {
          jawaban: 'Di bawah 75%',
          arti: 'waspada',
          dampak_harga: '-10%',
          saran_balasan: 'Perlu ganti baterai, boleh kurang ya.',
        },
      ],
    },
    {
      pertanyaan: 'Apakah iCloud bersih dan bisa reset?',
      kenapa_penting: 'Kalau masih nyangkut HP tidak bisa dipakai.',
      kemungkinan_jawaban: [
        {
          jawaban: 'Bisa reset di tempat',
          arti: 'aman',
          dampak_harga: '0%',
          saran_balasan: 'Oke kita reset bareng pas COD.',
        },
        {
          jawaban: 'Lupa password iCloud',
          arti: 'bahaya',
          dampak_harga: '-40%',
          saran_balasan: 'Maaf kalau iCloud terkunci saya skip dulu.',
        },
      ],
    },
  ];

  const noneSelected = calculateAdjustedTarget(4000000, 4500000, questions, {});
  assert.equal(noneSelected.adjustedTarget, 4000000);
  assert.equal(noneSelected.hasDangerAnswer, false);
  assert.equal(noneSelected.changedFromBase, false);

  const cautionOnly = calculateAdjustedTarget(4000000, 4500000, questions, { 0: 1 });
  assert.equal(cautionOnly.adjustedTarget, 3600000);
  assert.equal(cautionOnly.hasDangerAnswer, false);
  assert.equal(cautionOnly.hasCautionAnswer, true);
  assert.equal(cautionOnly.changedFromBase, true);

  const dangerSelected = calculateAdjustedTarget(4000000, 4500000, questions, { 0: 1, 1: 1 });
  assert.equal(dangerSelected.hasDangerAnswer, true);
  assert.equal(dangerSelected.adjustedTarget, 2000000);
});

test('calculateNegotiationRange computes Rupiah examples accurately', () => {
  const range = calculateNegotiationRange(5000000, {
    minimal_turun_persen: 10,
    maksimal_turun_persen: 25,
  });
  assert.equal(range.minimalTurunPersen, 10);
  assert.equal(range.maksimalTurunPersen, 25);
  assert.equal(range.hargaTurunMinimal, 4500000);
  assert.equal(range.hargaTurunMaksimal, 3750000);
});

test('calculatePriceBarPosition keeps markers within 4%-96% bounds', () => {
  const layout = calculatePriceBarPosition(6000000, 3500000, 4200000);
  assert.ok(layout.fairStartPercent >= 4);
  assert.ok(layout.fairStartPercent + layout.fairWidthPercent <= 97);
  assert.ok(layout.sellerMarkerPercent > layout.fairStartPercent + layout.fairWidthPercent);
});

test('validateAndNormalizeAnalysis handles electronics and non-electronics payloads', () => {
  const sample = {
    barang: {
      nama: 'Meja Belajar Kayu Jati',
      kategori: 'Furnitur',
      perkiraan_model_atau_umur: 'Sekitar 2-3 tahun',
    },
    kondisi: {
      skor: 84,
      temuan: [{ bagian: 'Permukaan meja', masalah: 'Goresan halus', tingkat: 'ringan' }],
      tidak_terlihat: ['Kekokohan sambungan bawah'],
    },
    harga: {
      harga_minta_penjual: 650000,
      wajar_min: 450000,
      wajar_max: 600000,
      target_tawar_awal: 450000,
      batas_maksimal_bayar: 575000,
      verdict: 'kemahalan',
      persen_selisih: 15,
      alasan: 'Sedikit di atas rata-rata meja bekas ukuran standar.',
    },
    red_flag: [],
    skrip_tawar: {
      sopan: 'Permisi kak, apakah boleh Rp 450.000?',
      tegas: 'Saya ambil di Rp 500.000 hari ini ya.',
      santai: 'Boleh kurang dikit kak jadi 475rb?',
    },
    cek_langsung_cod: ['Cek goyang pada kaki meja'],
    elektronik: null,
    perlu_foto_tambahan: [],
  };

  const normalized = validateAndNormalizeAnalysis(sample, 650000);
  assert.equal(normalized.elektronik, null);
  assert.equal(normalized.kondisi.skor, 84);
  assert.equal(normalized.harga.verdict, 'kemahalan');
});
