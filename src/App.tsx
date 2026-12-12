/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { ErrorState } from './components/ErrorState';
import { Header } from './components/Header';
import { InputScreen } from './components/InputScreen';
import { LoadingScreen } from './components/LoadingScreen';
import { ResultScreen } from './components/ResultScreen';
import type { AnalysisResult, PhotoItem } from './types/analysis';

type ScreenState = 'input' | 'loading' | 'result' | 'error';

const THEME_STORAGE_KEY = 'tawar-cerdas-theme';

function getInitialDarkPreference(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark') {
      return true;
    }
    if (saved === 'light') {
      return false;
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  } catch {
    return false;
  }
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Gagal membaca file gambar.'));
      }
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(getInitialDarkPreference);
  const [screen, setScreen] = useState<ScreenState>('input');
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [price, setPrice] = useState<number>(0);
  const [notes, setNotes] = useState<string>('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const inFlightRef = useRef(false);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [isDark]);

  const handleAddPhotos = async (files: File[]): Promise<string | null> => {
    try {
      const converted = await Promise.all(
        files.map(async (file) => {
          const dataUrl = await readFileAsDataUrl(file);
          const commaIndex = dataUrl.indexOf(',');
          const base64 = commaIndex >= 0 ? dataUrl.slice(commaIndex + 1) : dataUrl;
          return {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            name: file.name,
            mimeType: file.type || 'image/jpeg',
            size: file.size,
            dataUrl,
            base64,
          } satisfies PhotoItem;
        }),
      );

      setPhotos((prev) => [...prev, ...converted].slice(0, 3));
      return null;
    } catch {
      return 'Sebagian file foto gagal dibaca. Coba pilih foto lain.';
    }
  };

  const handleRemovePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((item) => item.id !== id));
  };

  const runAnalysis = async () => {
    if (inFlightRef.current || photos.length === 0 || price <= 0) {
      return;
    }

    inFlightRef.current = true;
    setScreen('loading');
    setErrorMessage('');

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          images: photos.map((p) => ({
            mimeType: p.mimeType,
            base64: p.base64,
          })),
          price,
          notes,
        }),
      });

      let data: unknown = null;
      try {
        data = await response.json();
      } catch {
        throw new Error('Respons server tidak valid. Silakan coba lagi.');
      }

      if (!response.ok) {
        const serverErr =
          typeof data === 'object' &&
          data !== null &&
          'error' in data &&
          typeof (data as { error: unknown }).error === 'string'
            ? (data as { error: string }).error
            : 'Gagal menganalisis barang. Silakan coba lagi.';
        throw new Error(serverErr);
      }

      setResult(data as AnalysisResult);
      setScreen('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : 'Terjadi gangguan koneksi. Periksa internet lalu coba lagi.';
      setErrorMessage(msg);
      setScreen('error');
    } finally {
      inFlightRef.current = false;
    }
  };

  const handleReset = () => {
    setPhotos([]);
    setPrice(0);
    setNotes('');
    setResult(null);
    setErrorMessage('');
    setScreen('input');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <Header isDark={isDark} onToggleTheme={() => setIsDark((prev) => !prev)} />

      <main className="mx-auto w-full max-w-[480px] px-4 py-5">
        {screen === 'input' && (
          <InputScreen
            photos={photos}
            price={price}
            notes={notes}
            isLoading={false}
            onAddPhotos={handleAddPhotos}
            onRemovePhoto={handleRemovePhoto}
            onChangePrice={setPrice}
            onChangeNotes={setNotes}
            onSubmit={runAnalysis}
          />
        )}

        {screen === 'loading' && <LoadingScreen photoCount={photos.length} price={price} />}

        {screen === 'result' && result && (
          <ResultScreen result={result} photos={photos} onReset={handleReset} />
        )}

        {screen === 'error' && (
          <ErrorState
            message={errorMessage}
            onRetry={runAnalysis}
            onEditInput={() => setScreen('input')}
          />
        )}
      </main>
    </div>
  );
}
