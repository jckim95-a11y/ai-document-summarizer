'use client';

import { useState } from 'react';
import FileUpload from '@/components/FileUpload';
import SummaryResult from '@/components/SummaryResult';
import LoadingSpinner from '@/components/LoadingSpinner';

interface SummarySection {
  title: string;
  content: string;
  points: string[];
}

interface SummaryData {
  source?: string;
  sections: SummarySection[];
  keywords: string[];
  charCount?: number;
}

interface ApiError {
  code: string;
  message: string;
}

type SummaryLength = 'short' | 'medium' | 'long';

const LENGTH_OPTIONS: { value: SummaryLength; label: string; desc: string }[] = [
  { value: 'short', label: '1페이지', desc: '~500자' },
  { value: 'medium', label: '2페이지', desc: '~1000자' },
  { value: 'long', label: '4페이지', desc: '~2000자' },
];

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SummaryData | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [summaryLength, setSummaryLength] = useState<SummaryLength>('medium');

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setResult(null);
    setError(null);
  };

  const handleSubmit = async () => {
    if (!file) return;

    setLoading(true);
    setError(null);
    setResult(null);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('length', summaryLength);

      const response = await fetch('/api/summarize', {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error);
        return;
      }

      setResult(data);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setError({ code: 'TIMEOUT', message: '요청 시간이 초과되었습니다. 다시 시도해주세요.' });
      } else {
        setError({ code: 'UNKNOWN', message: '알 수 없는 오류가 발생했습니다.' });
      }
    } finally {
      clearTimeout(timeout);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <main className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-10">
          AI 문서 요약 서비스
        </h1>

        <FileUpload onFileSelect={handleFileSelect} disabled={loading} />

        {file && !loading && !result && (
          <div className="mt-6 space-y-4">
            <div className="flex justify-center gap-3">
              {LENGTH_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setSummaryLength(opt.value)}
                  className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
                    summaryLength === opt.value
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white dark:bg-zinc-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-blue-400'
                  }`}
                >
                  {opt.label}
                  <span className="block text-xs opacity-70">{opt.desc}</span>
                </button>
              ))}
            </div>
            <div className="text-center">
              <button
                onClick={handleSubmit}
                className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium text-lg"
              >
                요약 시작
              </button>
            </div>
          </div>
        )}

        {loading && <LoadingSpinner />}

        {error && (
          <div className="mt-6 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg p-5 text-center">
            <p className="text-red-600 dark:text-red-400 font-medium">{error.message}</p>
            <button
              onClick={handleSubmit}
              className="mt-3 px-4 py-2 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 rounded-lg hover:bg-red-200 dark:hover:bg-red-800 transition-colors text-sm"
            >
              다시 시도
            </button>
          </div>
        )}

        {result && (
          <div className="mt-8">
            <SummaryResult source={result.source} sections={result.sections} keywords={result.keywords} charCount={result.charCount} />
          </div>
        )}

        <footer className="mt-16 pt-6 border-t border-gray-200 dark:border-gray-800 text-center text-sm text-gray-500 dark:text-gray-400">
          PDF 또는 TXT 문서를 업로드하면 AI가 요약과 핵심 키워드를 추출합니다.
        </footer>
      </main>
    </div>
  );
}
