import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { formatRupiah } from '../utils/formatters';

const LOADING_MESSAGES = [
  'Memeriksa kondisi barang...',
  'Membandingkan harga pasar...',
  'Menyusun skrip tawar...',
];

interface LoadingScreenProps {
  photoCount: number;
  price: number;
}

export function LoadingScreen({ photoCount, price }: LoadingScreenProps) {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 2200);

    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <section
      aria-live="polite"
      className="flex min-h-[60vh] flex-col items-center justify-center py-10"
    >
      <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
          <Loader2 className="h-7 w-7 animate-spin motion-reduce:animate-none" aria-hidden="true" />
        </div>

        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          Sedang menganalisis barang
        </h2>

        <p
          key={messageIndex}
          className="mt-2 min-h-[24px] text-sm font-medium text-blue-600 transition-opacity duration-200 dark:text-blue-400"
        >
          {LOADING_MESSAGES[messageIndex]}
        </p>

        <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>{photoCount} foto diunggah</span>
          <span aria-hidden="true">·</span>
          <span className="font-num">{formatRupiah(price)}</span>
        </div>
      </div>
    </section>
  );
}
