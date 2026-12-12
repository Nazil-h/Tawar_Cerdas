import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { SkripTawar } from '../../types/analysis';
import { copyTextToClipboard } from '../../utils/clipboard';

interface NegotiationScriptCardProps {
  skrip: SkripTawar;
}

type ScriptTone = keyof SkripTawar;

const TABS: Array<{ id: ScriptTone; label: string }> = [
  { id: 'sopan', label: 'Sopan' },
  { id: 'tegas', label: 'Tegas' },
  { id: 'santai', label: 'Santai' },
];

export function NegotiationScriptCard({ skrip }: NegotiationScriptCardProps) {
  const [activeTone, setActiveTone] = useState<ScriptTone>('sopan');
  const [copiedTone, setCopiedTone] = useState<ScriptTone | null>(null);

  const currentScript = skrip[activeTone];
  const isCopied = copiedTone === activeTone;

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(currentScript);
    if (ok) {
      setCopiedTone(activeTone);
      window.setTimeout(() => {
        setCopiedTone((prev) => (prev === activeTone ? null : prev));
      }, 2000);
    }
  };

  return (
    <section
      aria-labelledby="script-card-heading"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2
          id="script-card-heading"
          className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400"
        >
          Skrip Tawar
        </h2>
        <span className="text-xs text-slate-500 dark:text-slate-400">Siap kirim ke chat</span>
      </div>

      {/* Segmented Tabs */}
      <div
        role="tablist"
        aria-label="Pilih gaya bahasa skrip tawar"
        className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800"
      >
        {TABS.map((tab) => {
          const isActive = activeTone === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTone(tab.id)}
              className={`min-h-[44px] rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                isActive
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Script Body */}
      <div
        role="tabpanel"
        className="mt-3 rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-sm leading-relaxed whitespace-pre-line text-slate-800 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-100"
      >
        {currentScript}
      </div>

      <button
        type="button"
        onClick={handleCopy}
        className={`mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
          isCopied
            ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
            : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700'
        }`}
      >
        {isCopied ? (
          <>
            <Check className="h-4 w-4" aria-hidden="true" />
            <span>Tersalin!</span>
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" aria-hidden="true" />
            <span>Salin Skrip</span>
          </>
        )}
      </button>
    </section>
  );
}
