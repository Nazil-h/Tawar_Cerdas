import { useId, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { AlertCircle, Camera, ImagePlus, Trash2 } from 'lucide-react';
import type { PhotoItem } from '../types/analysis';
import { formatThousands, parseRupiahInput } from '../utils/formatters';
import { canSubmitAnalysis, MAX_PHOTOS, validateImageFiles } from '../utils/validation';

interface InputScreenProps {
  photos: PhotoItem[];
  price: number;
  notes: string;
  isLoading: boolean;
  onAddPhotos: (files: File[]) => Promise<string | null>;
  onRemovePhoto: (id: string) => void;
  onChangePrice: (nextPrice: number) => void;
  onChangeNotes: (nextNotes: string) => void;
  onSubmit: () => void;
}

export function InputScreen({
  photos,
  price,
  notes,
  isLoading,
  onAddPhotos,
  onRemovePhoto,
  onChangePrice,
  onChangeNotes,
  onSubmit,
}: InputScreenProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileInputId = useId();
  const priceInputId = useId();
  const notesInputId = useId();

  const [fileError, setFileError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const canSubmit = canSubmitAnalysis(photos.length, price, isLoading);

  const processIncomingFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) {
      return;
    }

    const incoming = Array.from(fileList);
    const validation = validateImageFiles(incoming, photos.length);

    if (validation.accepted.length > 0) {
      const readError = await onAddPhotos(validation.accepted);
      setFileError(validation.error || readError);
    } else if (validation.error) {
      setFileError(validation.error);
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    await processIncomingFiles(files);
    event.target.value = '';
  };

  const handleDrop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    await processIncomingFiles(event.dataTransfer.files);
  };

  const handlePriceInput = (event: ChangeEvent<HTMLInputElement>) => {
    const parsed = parseRupiahInput(event.target.value);
    onChangePrice(parsed);
  };

  const triggerFilePicker = () => {
    if (photos.length >= MAX_PHOTOS) {
      setFileError('Maksimal 3 foto. Hapus salah satu foto jika ingin mengganti.');
      return;
    }
    fileInputRef.current?.click();
  };

  return (
    <section className="space-y-5">
      <div className="space-y-1.5 pt-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 [text-wrap:balance]">
          Jangan overpay barang bekas
        </h1>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Unggah foto barang dan harga dari penjual. Dapatkan patokan harga wajar, cek kondisi, dan skrip tawar yang pas.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (canSubmit) {
            onSubmit();
          }
        }}
        className="space-y-5"
        noValidate
      >
        {/* Foto Barang */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Foto barang
            </span>
            <span className="text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {photos.length}/{MAX_PHOTOS} foto · Maks. 5 MB
            </span>
          </div>

          <input
            ref={fileInputRef}
            id={fileInputId}
            type="file"
            accept="image/*"
            multiple
            aria-label="Pilih file foto barang"
            onChange={handleFileChange}
            className="sr-only"
          />

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`rounded-xl border border-dashed p-3 transition-colors ${
              isDragging
                ? 'border-blue-600 bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/30'
                : 'border-slate-300 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-800/40'
            }`}
          >
            {photos.length === 0 ? (
              <button
                type="button"
                onClick={triggerFilePicker}
                className="flex min-h-[120px] w-full flex-col items-center justify-center gap-2 rounded-lg px-3 py-4 text-center transition-colors hover:bg-slate-100/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:hover:bg-slate-800"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                  <Camera className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Ketuk untuk pilih atau ambil foto
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  1–3 foto dari berbagai sisi agar penilaian makin akurat
                </span>
              </button>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2.5">
                  {photos.map((photo, index) => (
                    <div
                      key={photo.id}
                      className="relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                    >
                      <img
                        src={photo.dataUrl}
                        alt={`Preview foto barang ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          onRemovePhoto(photo.id);
                          setFileError(null);
                        }}
                        aria-label={`Hapus foto ${photo.name}`}
                        className="absolute top-1 right-1 flex h-11 w-11 items-center justify-center rounded-lg bg-slate-900/75 text-white transition-colors hover:bg-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  ))}

                  {photos.length < MAX_PHOTOS && (
                    <button
                      type="button"
                      onClick={triggerFilePicker}
                      aria-label="Tambah foto barang"
                      className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-white px-2 text-center text-slate-600 transition-colors hover:border-blue-600 hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-blue-400 dark:hover:text-blue-400"
                    >
                      <ImagePlus className="h-5 w-5" aria-hidden="true" />
                      <span className="text-xs font-medium">Tambah</span>
                    </button>
                  )}
                </div>

                {photos.length >= MAX_PHOTOS && (
                  <button
                    type="button"
                    onClick={triggerFilePicker}
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    Maksimal 3 foto terpasang
                  </button>
                )}
              </div>
            )}
          </div>

          {fileError && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{fileError}</span>
            </div>
          )}
        </div>

        {/* Harga Penjual */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <label
            htmlFor={priceInputId}
            className="mb-2 block text-sm font-semibold text-slate-900 dark:text-slate-100"
          >
            Harga yang diminta penjual
          </label>
          <div className="relative flex items-center">
            <span className="pointer-events-none absolute left-3.5 text-sm font-semibold text-slate-500 dark:text-slate-400">
              Rp
            </span>
            <input
              id={priceInputId}
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={formatThousands(price)}
              onChange={handlePriceInput}
              placeholder="2.500.000"
              className="font-num min-h-[48px] w-full rounded-xl border border-slate-300 bg-slate-50/60 py-2.5 pr-4 pl-10 text-base font-semibold text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-400 dark:focus:bg-slate-800"
            />
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Masukkan angka harga sesuai iklan atau penawaran penjual.
          </p>
        </div>

        {/* Catatan Opsional */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <label
            htmlFor={notesInputId}
            className="mb-2 block text-sm font-semibold text-slate-900 dark:text-slate-100"
          >
            Catatan tambahan <span className="font-normal text-slate-500 dark:text-slate-400">(opsional)</span>
          </label>
          <textarea
            id={notesInputId}
            rows={3}
            value={notes}
            onChange={(e) => onChangeNotes(e.target.value)}
            maxLength={500}
            placeholder="Misal: Penjual bilang pemakaian 1 tahun, dus hilang, lokasi COD Jakarta Selatan..."
            className="w-full resize-none rounded-xl border border-slate-300 bg-slate-50/60 px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-blue-400 dark:focus:bg-slate-800"
          />
        </div>

        {/* CTA */}
        <button
          type="submit"
          disabled={!canSubmit}
          className="min-h-[48px] w-full rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none dark:bg-blue-500 dark:hover:bg-blue-600 dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
        >
          Analisis Sekarang
        </button>
      </form>
    </section>
  );
}
