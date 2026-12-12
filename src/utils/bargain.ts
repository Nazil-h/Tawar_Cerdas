import type { PertanyaanPenjual, RentangNegoTotal } from '../types/analysis';

export interface ParsedImpact {
  percentDelta: number;
  fixedDelta: number;
}

export interface AdjustedTargetSummary {
  adjustedTarget: number;
  totalPercentDelta: number;
  totalFixedDelta: number;
  hasDangerAnswer: boolean;
  hasCautionAnswer: boolean;
  selectedCount: number;
  changedFromBase: boolean;
}

export interface NegotiationRangeSummary {
  minimalTurunPersen: number;
  maksimalTurunPersen: number;
  hargaTurunMinimal: number;
  hargaTurunMaksimal: number;
}

export interface PriceBarLayout {
  fairStartPercent: number;
  fairWidthPercent: number;
  sellerMarkerPercent: number;
}

export function roundToNearest5000(amount: number): number {
  if (!Number.isFinite(amount) || amount <= 0) {
    return 0;
  }
  return Math.round(amount / 5000) * 5000;
}

export function parsePriceImpact(dampakHarga: string): ParsedImpact {
  const text = (dampakHarga || '').trim().toLowerCase();
  if (!text) {
    return { percentDelta: 0, fixedDelta: 0 };
  }

  // Match percentage values like "-5% s/d -10%", "-15%", "turun 10%", "+5%"
  const percentMatches = [...text.matchAll(/([+-]?\d+(?:[.,]\d+)?)\s*%/g)];
  if (percentMatches.length > 0) {
    const isReductionContext =
      text.includes('turun') ||
      text.includes('diskon') ||
      text.includes('potong') ||
      text.includes('kurang');

    const nums = percentMatches
      .map((m) => Number.parseFloat(m[1].replace(',', '.')))
      .filter((n) => Number.isFinite(n))
      .map((n) => {
        if (n > 0 && (isReductionContext || text.includes('-'))) {
          // If the string looks like "-5% s/d 10%" or "turun 5-10%", treat positive second bound as negative
          return -n;
        }
        return n;
      });

    if (nums.length > 0) {
      const avg = nums.reduce((sum, val) => sum + val, 0) / nums.length;
      return { percentDelta: avg, fixedDelta: 0 };
    }
  }

  // Match Rupiah amounts like "-Rp200.000", "-200rb", "-1,5jt"
  const jtMatch = text.match(/([+-]?\d+(?:[.,]\d+)?)\s*(?:jt|juta)/);
  if (jtMatch) {
    const val = Number.parseFloat(jtMatch[1].replace(',', '.')) * 1_000_000;
    if (Number.isFinite(val)) {
      const signed =
        val > 0 && (text.includes('-') || text.includes('turun') || text.includes('potong'))
          ? -val
          : val;
      return { percentDelta: 0, fixedDelta: signed };
    }
  }

  const rbMatch = text.match(/([+-]?\d+(?:[.,]\d+)?)\s*(?:rb|ribu)/);
  if (rbMatch) {
    const val = Number.parseFloat(rbMatch[1].replace(',', '.')) * 1_000;
    if (Number.isFinite(val)) {
      const signed =
        val > 0 && (text.includes('-') || text.includes('turun') || text.includes('potong'))
          ? -val
          : val;
      return { percentDelta: 0, fixedDelta: signed };
    }
  }

  const rpMatch = text.match(/(?:rp\s*)([+-]?\d[\d.]*)|([+-]\s*rp\s*\d[\d.]*)/);
  if (rpMatch) {
    const rawNum = (rpMatch[1] || rpMatch[2] || '').replace(/[^\d-]/g, '');
    const parsed = Number.parseInt(rawNum, 10);
    if (Number.isFinite(parsed)) {
      const signed =
        parsed > 0 && (text.includes('-') || text.includes('turun') || text.includes('potong'))
          ? -parsed
          : parsed;
      return { percentDelta: 0, fixedDelta: signed };
    }
  }

  return { percentDelta: 0, fixedDelta: 0 };
}

export function calculateAdjustedTarget(
  baseTarget: number,
  sellerAsk: number,
  questions: readonly PertanyaanPenjual[],
  selectedAnswers: Record<number, number>,
): AdjustedTargetSummary {
  let totalPercentDelta = 0;
  let totalFixedDelta = 0;
  let hasDangerAnswer = false;
  let hasCautionAnswer = false;
  let selectedCount = 0;

  for (let qIndex = 0; qIndex < questions.length; qIndex += 1) {
    const answerIndex = selectedAnswers[qIndex];
    if (answerIndex === undefined || answerIndex === null) {
      continue;
    }
    const question = questions[qIndex];
    const option = question?.kemungkinan_jawaban?.[answerIndex];
    if (!option) {
      continue;
    }
    selectedCount += 1;
    if (option.arti === 'bahaya') {
      hasDangerAnswer = true;
    } else if (option.arti === 'waspada') {
      hasCautionAnswer = true;
    }

    const impact = parsePriceImpact(option.dampak_harga);
    totalPercentDelta += impact.percentDelta;
    totalFixedDelta += impact.fixedDelta;
  }

  if (selectedCount === 0 || (totalPercentDelta === 0 && totalFixedDelta === 0)) {
    return {
      adjustedTarget: Math.max(0, Math.round(baseTarget)),
      totalPercentDelta,
      totalFixedDelta,
      hasDangerAnswer,
      hasCautionAnswer,
      selectedCount,
      changedFromBase: false,
    };
  }

  const clampedPercent = Math.max(-75, Math.min(25, totalPercentDelta));
  const rawAdjusted = baseTarget * (1 + clampedPercent / 100) + totalFixedDelta;
  const floorPrice = Math.min(baseTarget, Math.max(10_000, Math.round(sellerAsk * 0.15)));
  const rounded = roundToNearest5000(Math.max(floorPrice, rawAdjusted));

  return {
    adjustedTarget: rounded,
    totalPercentDelta: clampedPercent,
    totalFixedDelta,
    hasDangerAnswer,
    hasCautionAnswer,
    selectedCount,
    changedFromBase: rounded !== Math.round(baseTarget),
  };
}

export function calculateNegotiationRange(
  sellerAsk: number,
  rentang: RentangNegoTotal,
): NegotiationRangeSummary {
  const minP = Math.max(0, Math.min(90, Math.round(rentang.minimal_turun_persen)));
  const maxP = Math.max(minP, Math.min(90, Math.round(rentang.maksimal_turun_persen)));

  return {
    minimalTurunPersen: minP,
    maksimalTurunPersen: maxP,
    hargaTurunMinimal: roundToNearest5000(sellerAsk * (1 - minP / 100)),
    hargaTurunMaksimal: roundToNearest5000(sellerAsk * (1 - maxP / 100)),
  };
}

export function calculatePriceBarPosition(
  sellerAsk: number,
  wajarMin: number,
  wajarMax: number,
): PriceBarLayout {
  const safeMin = Math.max(0, Math.min(wajarMin, wajarMax));
  const safeMax = Math.max(safeMin + 1, Math.max(wajarMin, wajarMax));
  const safeSeller = Math.max(0, sellerAsk);

  const spread = safeMax - safeMin;
  const domainMin = Math.max(0, Math.min(safeMin - spread * 0.65, safeSeller - spread * 0.25));
  const domainMax = Math.max(safeMax + spread * 0.65, safeSeller + spread * 0.25);
  const totalDomain = Math.max(1, domainMax - domainMin);

  const toPercent = (value: number) =>
    Math.max(4, Math.min(96, ((value - domainMin) / totalDomain) * 100));

  const fairStartPercent = toPercent(safeMin);
  const fairEndPercent = toPercent(safeMax);
  const fairWidthPercent = Math.max(8, fairEndPercent - fairStartPercent);
  const sellerMarkerPercent = toPercent(safeSeller);

  return {
    fairStartPercent,
    fairWidthPercent,
    sellerMarkerPercent,
  };
}
