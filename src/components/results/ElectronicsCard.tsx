import { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Copy,
  ShieldAlert,
} from 'lucide-react';
import type { AnswerMeaning, ElektronikInfo } from '../../types/analysis';
import {
  calculateNegotiationRange,
  type AdjustedTargetSummary,
} from '../../utils/bargain';
import { copyTextToClipboard } from '../../utils/clipboard';
import { formatRupiah } from '../../utils/formatters';

interface ElectronicsCardProps {
  elektronik: ElektronikInfo;
  sellerAsk: number;
  baseTarget: number;
  selectedAnswers: Record<number, number>;
  adjustedSummary: AdjustedTargetSummary;
  onSelectAnswer: (questionIndex: number, answerIndex: number) => void;
}

const MEANING_CONFIG: Record<
  AnswerMeaning,
  {
    label: string;
    badgeClass: string;
    icon: typeof CheckCircle2;
  }
> = {
  aman: {
    label: 'Aman',
    badgeClass:
      'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-200',
    icon: CheckCircle2,
  },
  waspada: {
    label: 'Waspada',
    badgeClass:
      'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-200',
    icon: AlertTriangle,
  },
  bahaya: {
    label: 'Bahaya',
    badgeClass:
      'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-200',
    icon: AlertOctagon,
  },
};

export function ElectronicsCard({
  elektronik,
  sellerAsk,
  baseTarget,
  selectedAnswers,
  adjustedSummary,
  onSelectAnswer,
}: ElectronicsCardProps) {
  const [openQuestionIndex, setOpenQuestionIndex] = useState<number | null>(0);
  const [copiedReplyKey, setCopiedReplyKey] = useState<string | null>(null);

  const negoRange = calculateNegotiationRange(sellerAsk, elektronik.rentang_nego_total);

  const handleCopyReply = async (key: string, replyText: string) => {
    const ok = await copyTextToClipboard(replyText);
    if (ok) {
      setCopiedReplyKey(key);
      window.setTimeout(() => {
        setCopiedReplyKey((prev) => (prev === key ? null : prev));
      }, 2000);
    }
  };

  return (
    <section
      aria-labelledby="electronics-card-heading"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-3 space-y-1">
        <h2
          id="electronics-card-heading"
          className="text-base font-bold text-slate-900 dark:text-slate-100"
        >
          Tanya Penjual Dulu
        </h2>
        <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          Buka pertanyaan penting di bawah lalu ketuk jawaban penjual untuk memperbarui target tawar.
        </p>
      </div>

      {/* Live Target Tawar Summary */}
      <div className="mb-4 rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 dark:border-blue-900/60 dark:bg-blue-950/30">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-blue-800 dark:text-blue-300">
              Target tawar
            </p>
            <p
              data-testid="electronics-target-tawar"
              className="font-num text-lg font-bold text-blue-900 dark:text-blue-100"
            >
              {formatRupiah(adjustedSummary.adjustedTarget)}
            </p>
          </div>
          {adjustedSummary.changedFromBase && (
            <div className="text-right">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Sebelum tanya</p>
              <p className="font-num text-xs text-slate-500 line-through dark:text-slate-400">
                {formatRupiah(baseTarget)}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Danger Warning */}
      {adjustedSummary.hasDangerAnswer && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 p-3.5 text-rose-900 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-100"
        >
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
          <div className="space-y-0.5">
            <p className="text-sm font-bold">Pertimbangkan batal beli</p>
            <p className="text-xs leading-relaxed opacity-90">
              Ada jawaban berisiko tinggi yang berpotensi membuat biaya perbaikan membengkak atau barang bermasalah.
            </p>
          </div>
        </div>
      )}

      {/* Accordion Questions */}
      <div className="space-y-2.5">
        {elektronik.pertanyaan_ke_penjual.map((q, qIndex) => {
          const isOpen = openQuestionIndex === qIndex;
          const selectedIdx = selectedAnswers[qIndex];
          const selectedOpt =
            selectedIdx !== undefined ? q.kemungkinan_jawaban[selectedIdx] : undefined;

          return (
            <div
              key={qIndex}
              className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50/40 dark:border-slate-800 dark:bg-slate-800/30"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenQuestionIndex(isOpen ? null : qIndex)}
                className="flex min-h-[48px] w-full items-center justify-between gap-3 px-3.5 py-3 text-left transition-colors hover:bg-slate-100/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:hover:bg-slate-800/60"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {qIndex + 1}. {q.pertanyaan}
                  </p>
                  {selectedOpt && (
                    <p className="text-xs font-medium text-blue-600 dark:text-blue-400">
                      Dipilih: {selectedOpt.jawaban} ({selectedOpt.dampak_harga})
                    </p>
                  )}
                </div>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {isOpen && (
                <div className="space-y-3 border-t border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
                  <div className="rounded-lg bg-slate-50 px-3 py-2.5 text-xs leading-relaxed text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      Kenapa penting:{' '}
                    </span>
                    {q.kenapa_penting}
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Pilih jawaban penjual:
                    </p>

                    {q.kemungkinan_jawaban.map((opt, aIndex) => {
                      const isSelected = selectedIdx === aIndex;
                      const meaning = MEANING_CONFIG[opt.arti];
                      const MeaningIcon = meaning.icon;
                      const replyKey = `${qIndex}-${aIndex}`;
                      const isCopied = copiedReplyKey === replyKey;

                      return (
                        <div
                          key={aIndex}
                          className={`rounded-xl border p-3 transition-colors ${
                            isSelected
                              ? 'border-blue-600 bg-blue-50/50 dark:border-blue-400 dark:bg-blue-950/25'
                              : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                          }`}
                        >
                          <button
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => onSelectAnswer(qIndex, aIndex)}
                            className="flex min-h-[44px] w-full flex-col items-start gap-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                          >
                            <div className="flex w-full items-start justify-between gap-2">
                              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                {opt.jawaban}
                              </span>
                              <span
                                className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${meaning.badgeClass}`}
                              >
                                <MeaningIcon className="h-3 w-3" aria-hidden="true" />
                                <span>{meaning.label}</span>
                              </span>
                            </div>

                            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                              <span>Dampak ke harga:</span>
                              <span className="font-num font-semibold text-slate-900 dark:text-slate-100">
                                {opt.dampak_harga}
                              </span>
                            </div>
                          </button>

                          <div className="mt-2.5 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                              <span className="font-semibold text-slate-700 dark:text-slate-200">
                                Saran balasan:{' '}
                              </span>
                              {opt.saran_balasan}
                            </p>
                            <button
                              type="button"
                              onClick={() => handleCopyReply(replyKey, opt.saran_balasan)}
                              className={`mt-2 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                                isCopied
                                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                              }`}
                            >
                              {isCopied ? (
                                <>
                                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Tersalin!</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                  <span>Salin balasan</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Rentang Nego Total */}
      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/60">
        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
          Rentang nego total
        </p>
        <p className="mt-1 text-sm text-slate-800 dark:text-slate-100">
          Turun sekitar{' '}
          <strong className="font-num">
            {negoRange.minimalTurunPersen}% sampai {negoRange.maksimalTurunPersen}%
          </strong>{' '}
          dari harga penjual
        </p>
        <p className="font-num mt-1 text-xs font-semibold text-blue-700 dark:text-blue-300">
          Contoh angka: {formatRupiah(negoRange.hargaTurunMaksimal)} –{' '}
          {formatRupiah(negoRange.hargaTurunMinimal)}
        </p>
      </div>
    </section>
  );
}
