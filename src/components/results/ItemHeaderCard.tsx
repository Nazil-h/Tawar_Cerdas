import type { BarangInfo, PhotoItem } from '../../types/analysis';

interface ItemHeaderCardProps {
  barang: BarangInfo;
  photos: PhotoItem[];
}

export function ItemHeaderCard({ barang, photos }: ItemHeaderCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 [text-wrap:balance]">
            {barang.nama}
          </h1>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{barang.kategori}</span>
            <span aria-hidden="true">·</span>
            <span>{barang.perkiraan_model_atau_umur}</span>
          </div>
        </div>

        {photos.length > 0 && (
          <div className="flex shrink-0 -space-x-2">
            {photos.slice(0, 3).map((photo, index) => (
              <img
                key={photo.id}
                src={photo.dataUrl}
                alt={`Foto barang ${index + 1}`}
                className="h-11 w-11 rounded-xl border-2 border-white object-cover shadow-xs dark:border-slate-900"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
