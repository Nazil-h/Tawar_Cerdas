export const MAX_PHOTOS = 3;
export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface FileMeta {
  name: string;
  type: string;
  size: number;
}

export interface ValidationOutcome<T extends FileMeta> {
  accepted: T[];
  error: string | null;
}

export function validateImageFiles<T extends FileMeta>(
  incomingFiles: readonly T[],
  existingCount: number,
): ValidationOutcome<T> {
  if (incomingFiles.length === 0) {
    return { accepted: [], error: null };
  }

  if (existingCount >= MAX_PHOTOS) {
    return {
      accepted: [],
      error: 'Maksimal 3 foto. Hapus salah satu foto jika ingin mengganti.',
    };
  }

  const accepted: T[] = [];
  const errors: string[] = [];

  for (const file of incomingFiles) {
    const isImage = Boolean(file.type && file.type.toLowerCase().startsWith('image/'));
    if (!isImage) {
      errors.push(
        `File "${file.name}" bukan gambar. Pilih foto berformat JPG, PNG, atau WEBP.`,
      );
      continue;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      errors.push(
        `Ukuran foto "${file.name}" melebihi 5 MB. Kompres atau pilih foto yang lebih kecil.`,
      );
      continue;
    }

    if (existingCount + accepted.length >= MAX_PHOTOS) {
      errors.push('Maksimal 3 foto yang bisa diunggah. Foto ke-4 tidak ditambahkan.');
      break;
    }

    accepted.push(file);
  }

  return {
    accepted,
    error: errors.length > 0 ? errors[0] : null,
  };
}

export function canSubmitAnalysis(
  photoCount: number,
  price: number,
  isLoading: boolean,
): boolean {
  return (
    photoCount >= 1 &&
    photoCount <= MAX_PHOTOS &&
    Number.isFinite(price) &&
    price > 0 &&
    !isLoading
  );
}
