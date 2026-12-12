import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import type { AnalysisResult, PhotoItem } from '../types/analysis';
import { calculateAdjustedTarget } from '../utils/bargain';
import { AdditionalPhotoBanner } from './results/AdditionalPhotoBanner';
import { CodChecklistCard } from './results/CodChecklistCard';
import { ConditionCard } from './results/ConditionCard';
import { ElectronicsCard } from './results/ElectronicsCard';
import { ItemHeaderCard } from './results/ItemHeaderCard';
import { NegotiationScriptCard } from './results/NegotiationScriptCard';
import { PriceCard } from './results/PriceCard';
import { RedFlagCard } from './results/RedFlagCard';

interface ResultScreenProps {
  result: AnalysisResult;
  photos: PhotoItem[];
  onReset: () => void;
}

export function ResultScreen({ result, photos, onReset }: ResultScreenProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});

  const adjustedSummary = useMemo(() => {
    if (!result.elektronik) {
      return {
        adjustedTarget: result.harga.target_tawar_awal,
        totalPercentDelta: 0,
        totalFixedDelta: 0,
        hasDangerAnswer: false,
        hasCautionAnswer: false,
        selectedCount: 0,
        changedFromBase: false,
      };
    }
    return calculateAdjustedTarget(
      result.harga.target_tawar_awal,
      result.harga.harga_minta_penjual,
      result.elektronik.pertanyaan_ke_penjual,
      selectedAnswers,
    );
  }, [result, selectedAnswers]);

  const handleSelectAnswer = (questionIndex: number, answerIndex: number) => {
    setSelectedAnswers((prev) => {
      if (prev[questionIndex] === answerIndex) {
        const next = { ...prev };
        delete next[questionIndex];
        return next;
      }
      return {
        ...prev,
        [questionIndex]: answerIndex,
      };
    });
  };

  return (
    <div className="space-y-4 pb-8">
      {/* a. Header barang */}
      <ItemHeaderCard barang={result.barang} photos={photos} />

      {/* b. Kartu HARGA */}
      <PriceCard
        harga={result.harga}
        adjustedTarget={adjustedSummary.adjustedTarget}
        targetWasAdjusted={adjustedSummary.changedFromBase}
      />

      {/* c. Kartu KONDISI */}
      <ConditionCard kondisi={result.kondisi} />

      {/* d. Kartu RED FLAG (hanya jika ada) */}
      <RedFlagCard redFlags={result.red_flag} />

      {/* e. Kartu SKRIP TAWAR */}
      <NegotiationScriptCard skrip={result.skrip_tawar} />

      {/* f. Kartu CEK SAAT COD */}
      <CodChecklistCard items={result.cek_langsung_cod} />

      {/* Fitur Elektronik: Tanya Penjual Dulu (hanya jika barang elektronik) */}
      {result.elektronik && (
        <ElectronicsCard
          elektronik={result.elektronik}
          sellerAsk={result.harga.harga_minta_penjual}
          baseTarget={result.harga.target_tawar_awal}
          selectedAnswers={selectedAnswers}
          adjustedSummary={adjustedSummary}
          onSelectAnswer={handleSelectAnswer}
        />
      )}

      {/* g. Banner foto tambahan (hanya jika ada saran) */}
      <AdditionalPhotoBanner suggestions={result.perlu_foto_tambahan} />

      {/* h. Tombol Analisis Barang Lain */}
      <div className="pt-2">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-blue-500 dark:hover:bg-blue-600"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Analisis Barang Lain</span>
        </button>
      </div>
    </div>
  );
}
