import { AlertTriangle, BadgeCheck, TrendingDown } from 'lucide-react';
import type { HargaInfo, PriceVerdict } from '../../types/analysis';
import { calculatePriceBarPosition } from '../../utils/bargain';
import { formatRupiah } from '../../utils/formatters';

interface PriceCardProps {
  harga: HargaInfo;
  adjustedTarget: number;
  targetWasAdjusted: boolean;
}

const VERDICT_CONFIG: Record<
  PriceVerdict,
  {
    label: string;
    bannerClass: string;
    markerColor: string;
    icon: typeof BadgeCheck;
  }
> = {
  murah: {
    label: 'Harga Murah',
    bannerClass:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-800/70',
    markerColor: 'bg-emerald-600 dark:bg-emerald-400',
    icon: TrendingDown,
  },
  wajar: {
    label: 'Harga Wajar',
    bannerClass:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-800/70',
    markerColor: 'bg-amber-500 dark:bg-amber-400',
    icon: BadgeCheck,
  },
  kemahalan: {
    label: 'Kemahalan',
    bannerClass:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-800/70',
    markerColor: 'bg-rose-600 dark:bg-rose-400',
    icon: AlertTriangle,
  },
};

function formatSelisihText(persen: number, verdict: PriceVerdict): string {
  const absVal = Math.abs(Math.round(persen));
  if (absVal === 0) {
    return 'Tepat di rentang pasar wajar';
  }
  if (verdict === 'murah' || persen < 0) {
    return `${absVal}% lebih murah dari harga pasar`;
  }
  if (verdict === 'kemahalan' || persen > 0) {
    return `+${absVal}% di atas harga pasar wajar`;
  }
  return `${absVal}% dari rata-rata pasar`;
}

export function PriceCard({ harga, adjustedTarget, targetWasAdjusted }: PriceCardProps) {
  const cfg = VERDICT_CONFIG[harga.verdict];
  const VerdictIcon = cfg.icon;
  const barLayout = calculatePriceBarPosition(
    harga.harga_minta_penjual,
    harga.wajar_min,
    harga.wajar_max,
  );

  const displayedTarget = targetWasAdjusted ? adjustedTarget : harga.target_tawar_awal;

  return (
    <section
      aria-labelledby="price-card-heading"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-md dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2
          id="price-card-heading"
          className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400"
        >
          Analisis Harga
        </h2>
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Harga penjual: <strong className="font-num text-slate-900 dark:text-slate-100">{formatRupiah(harga.harga_minta_penjual)}</strong>
        </span>
      </div>

      {/* Verdict Banner */}
      <div className={`rounded-xl border p-4 ${cfg.bannerClass}`}>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <VerdictIcon className="h-6 w-6 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-2xl font-bold tracking-tight">{cfg.label}</p>
              <p className="text-xs font-medium opacity-90 tabular-nums">
                {formatSelisihText(harga.persen_selisih, harga.verdict)}
              </p>
            </div>
          </div>
          <span className="font-num text-xl font-bold">
            {harga.persen_selisih > 0 ? `+${harga.persen_selisih}%` : `${harga.persen_selisih}%`}
          </span>
        </div>
      </div>

      {/* Visual Price Position Bar */}
      <div className="mt-5 space-y-2.5">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>Posisi terhadap harga wajar</span>
          <span className="font-num font-medium text-slate-700 dark:text-slate-200">
            {formatRupiah(harga.wajar_min)} – {formatRupiah(harga.wajar_max)}
          </span>
        </div>

        <div
          className="relative h-4 w-full rounded-full bg-slate-100 dark:bg-slate-800"
          role="img"
          aria-label={`Rentang wajar ${formatRupiah(harga.wajar_min)} sampai ${formatRupiah(harga.wajar_max)}, harga penjual ${formatRupiah(harga.harga_minta_penjual)}`}
        >
          {/* Fair Range Band */}
          <div
            className="absolute top-0 bottom-0 rounded-full bg-blue-600/20 border border-blue-600/40 dark:bg-blue-400/25 dark:border-blue-400/40"
            style={{
              left: `${barLayout.fairStartPercent}%`,
              width: `${barLayout.fairWidthPercent}%`,
            }}
          />

          {/* Seller Price Pin */}
          <div
            className={`absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-sm dark:border-slate-900 ${cfg.markerColor}`}
            style={{ left: `${barLayout.sellerMarkerPercent}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>Lebih murah</span>
          <span className="font-medium text-blue-600 dark:text-blue-400">Area wajar</span>
          <span>Lebih mahal</span>
        </div>
      </div>

      {/* Target Tawar & Batas Maksimal */}
      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 dark:border-blue-900/60 dark:bg-blue-950/30">
          <p className="text-xs font-medium text-blue-800 dark:text-blue-300">
            Tawar mulai dari
          </p>
          {targetWasAdjusted && (
            <p className="font-num mt-0.5 text-xs text-slate-500 line-through dark:text-slate-400">
              {formatRupiah(harga.target_tawar_awal)}
            </p>
          )}
          <p
            data-testid="primary-target-tawar"
            className="font-num mt-1 text-base font-bold text-blue-900 sm:text-lg dark:text-blue-100"
          >
            {formatRupiah(displayedTarget)}
          </p>
          {targetWasAdjusted && (
            <p className="mt-0.5 text-[11px] font-medium text-blue-700 dark:text-blue-300">
              Disesuaikan info penjual
            </p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
          <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
            Jangan bayar lebih dari
          </p>
          <p className="font-num mt-1 text-base font-bold text-slate-900 sm:text-lg dark:text-slate-100">
            {formatRupiah(harga.batas_maksimal_bayar)}
          </p>
        </div>
      </div>

      {/* Short Reason */}
      <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {harga.alasan}
      </p>
    </section>
  );
}
