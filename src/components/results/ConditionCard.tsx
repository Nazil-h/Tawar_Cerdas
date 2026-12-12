import { EyeOff } from 'lucide-react';
import type { KondisiInfo, SeverityLevel } from '../../types/analysis';

interface ConditionCardProps {
  kondisi: KondisiInfo;
}

const SEVERITY_STYLES: Record<SeverityLevel, { label: string; className: string }> = {
  ringan: {
    label: 'Ringan',
    className:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  },
  sedang: {
    label: 'Sedang',
    className:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/70',
  },
  berat: {
    label: 'Berat',
    className:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/70',
  },
};

function getScoreStrokeClass(score: number): string {
  if (score >= 80) {
    return 'stroke-emerald-600 dark:stroke-emerald-400';
  }
  if (score >= 55) {
    return 'stroke-amber-500 dark:stroke-amber-400';
  }
  return 'stroke-rose-600 dark:stroke-rose-400';
}

function getScoreLabel(score: number): string {
  if (score >= 85) {
    return 'Sangat baik';
  }
  if (score >= 70) {
    return 'Cukup baik';
  }
  if (score >= 50) {
    return 'Banyak catatan';
  }
  return 'Kondisi kurang baik';
}

export function ConditionCard({ kondisi }: ConditionCardProps) {
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const clampedScore = Math.max(0, Math.min(100, kondisi.skor));
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference;

  return (
    <section
      aria-labelledby="condition-card-heading"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <h2
        id="condition-card-heading"
        className="mb-4 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400"
      >
        Kondisi Barang
      </h2>

      {/* Score Ring + Summary */}
      <div className="flex items-center gap-4">
        <div className="relative h-20 w-20 shrink-0">
          <svg className="h-20 w-20 -rotate-90" viewBox="0 0 84 84" aria-hidden="true">
            <circle
              cx="42"
              cy="42"
              r={radius}
              fill="none"
              strokeWidth="7"
              className="stroke-slate-100 dark:stroke-slate-800"
            />
            <circle
              cx="42"
              cy="42"
              r={radius}
              fill="none"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className={`transition-all duration-500 ${getScoreStrokeClass(clampedScore)}`}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-num text-xl font-bold text-slate-900 dark:text-slate-100">
              {clampedScore}
            </span>
            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
              / 100
            </span>
          </div>
        </div>

        <div className="space-y-1">
          <p className="text-base font-bold text-slate-900 dark:text-slate-100">
            {getScoreLabel(clampedScore)}
          </p>
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            Penilaian visual berdasarkan bagian yang terlihat pada foto yang diunggah.
          </p>
        </div>
      </div>

      {/* Findings */}
      <div className="mt-5 space-y-2.5">
        <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          Temuan dari foto
        </h3>

        {kondisi.temuan.length === 0 ? (
          <p className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-sm text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
            Tidak ada kerusakan mencolok yang tampak dari foto.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-100 bg-slate-50/50 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-800/30">
            {kondisi.temuan.map((item, idx) => {
              const sev = SEVERITY_STYLES[item.tingkat];
              return (
                <li key={`${item.bagian}-${idx}`} className="flex items-start justify-between gap-3 px-3.5 py-3">
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {item.bagian}
                    </p>
                    <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {item.masalah}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-md border px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${sev.className}`}
                  >
                    {sev.label}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Tidak Terlihat dari Foto */}
      {kondisi.tidak_terlihat.length > 0 && (
        <div className="mt-4 rounded-xl bg-slate-50/80 p-3.5 text-slate-500 dark:bg-slate-800/40 dark:text-slate-400">
          <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold">
            <EyeOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Tidak terlihat dari foto</span>
          </div>
          <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed">
            {kondisi.tidak_terlihat.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
