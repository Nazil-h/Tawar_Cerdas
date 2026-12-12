import { Camera } from 'lucide-react';

interface AdditionalPhotoBannerProps {
  suggestions: string[];
}

export function AdditionalPhotoBanner({ suggestions }: AdditionalPhotoBannerProps) {
  if (suggestions.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="additional-photo-heading"
      className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 dark:border-amber-900/70 dark:bg-amber-950/30"
    >
      <div className="mb-2 flex items-center gap-2 text-amber-900 dark:text-amber-200">
        <Camera className="h-4 w-4 shrink-0" aria-hidden="true" />
        <h2 id="additional-photo-heading" className="text-sm font-bold">
          Foto kurang jelas, coba tambahkan:
        </h2>
      </div>

      <ul className="list-disc space-y-1 pl-5 text-xs leading-relaxed text-amber-900 dark:text-amber-100">
        {suggestions.map((item, idx) => (
          <li key={idx}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
