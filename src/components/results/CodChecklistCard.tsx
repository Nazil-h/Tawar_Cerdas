import { useState } from 'react';

interface CodChecklistCardProps {
  items: string[];
}

export function CodChecklistCard({ items }: CodChecklistCardProps) {
  const [checkedMap, setCheckedMap] = useState<Record<number, boolean>>({});

  if (items.length === 0) {
    return null;
  }

  const checkedCount = items.reduce((acc, _item, idx) => acc + (checkedMap[idx] ? 1 : 0), 0);

  const toggleItem = (idx: number) => {
    setCheckedMap((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  return (
    <section
      aria-labelledby="cod-checklist-heading"
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2
          id="cod-checklist-heading"
          className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400"
        >
          Cek Saat COD
        </h2>
        <span className="font-num text-xs text-slate-500 dark:text-slate-400">
          {checkedCount}/{items.length} dicek
        </span>
      </div>

      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
        {items.map((item, idx) => {
          const isChecked = Boolean(checkedMap[idx]);
          return (
            <li key={idx}>
              <label className="flex min-h-[44px] cursor-pointer items-start gap-3 py-2.5 text-sm leading-snug">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleItem(idx)}
                  className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-slate-300 accent-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-600 dark:bg-slate-800"
                />
                <span
                  className={
                    isChecked
                      ? 'text-slate-400 line-through dark:text-slate-500'
                      : 'text-slate-800 dark:text-slate-100'
                  }
                >
                  {item}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
