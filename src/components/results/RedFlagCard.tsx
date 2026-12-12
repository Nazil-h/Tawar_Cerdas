import { ShieldAlert } from 'lucide-react';

interface RedFlagCardProps {
  redFlags: string[];
}

export function RedFlagCard({ redFlags }: RedFlagCardProps) {
  if (redFlags.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="red-flag-heading"
      className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 shadow-sm dark:border-rose-900/70 dark:bg-rose-950/30"
    >
      <div className="mb-3 flex items-center gap-2 text-rose-800 dark:text-rose-200">
        <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden="true" />
        <h2 id="red-flag-heading" className="text-sm font-bold">
          Perhatian & Red Flag
        </h2>
      </div>

      <ul className="space-y-2 text-sm leading-relaxed text-rose-900 dark:text-rose-100">
        {redFlags.map((flag, idx) => (
          <li key={idx} className="flex items-start gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-600 dark:bg-rose-400" aria-hidden="true" />
            <span>{flag}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
