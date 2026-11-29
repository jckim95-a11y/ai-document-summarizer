'use client';

import { useState } from 'react';

interface SummarySection {
  title: string;
  content: string;
  points: string[];
}

interface SummaryResultProps {
  source?: string;
  sections: SummarySection[];
  keywords: string[];
  charCount?: number;
}

export default function SummaryResult({ source, sections, keywords, charCount }: SummaryResultProps) {
  const [copied, setCopied] = useState(false);

  const formatText = () => {
    const sourceText = source ? `[출처] ${source}\n\n` : '';
    const body = sourceText + sections.map((s, i) => {
      const header = `${i + 1}. ${s.title}`;
      const points = s.points.map(p => `  * ${p}`).join('\n');
      return points ? `${header}\n${s.content}\n${points}` : `${header}\n${s.content}`;
    }).join('\n\n');
    return `[요약]\n${body}\n\n[키워드]\n${keywords.join(', ')}`;
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(formatText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([formatText()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '요약결과.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
            요약문
          </h2>
          {charCount != null && (
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {charCount.toLocaleString()}자
            </span>
          )}
        </div>
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-5 space-y-5">
          {source && (
            <p className="text-gray-600 dark:text-gray-300 text-sm italic border-l-4 border-blue-500 pl-3">
              {source}
            </p>
          )}
          {sections.map((section, i) => (
            <div key={i}>
              <h3 className="text-base font-semibold text-blue-700 dark:text-blue-400 mb-2">
                {i + 1}. {section.title}
              </h3>
              <p className="text-gray-700 dark:text-gray-200 leading-relaxed mb-2">
                {section.content}
              </p>
              {section.points.length > 0 && (
                <ul className="list-disc list-inside space-y-1 text-gray-600 dark:text-gray-300 text-sm pl-2">
                  {section.points.map((point, j) => (
                    <li key={j}>{point}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-3">
          핵심 키워드
        </h2>
        <div className="flex flex-wrap gap-2">
          {keywords.map((keyword, i) => (
            <span
              key={i}
              className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm font-medium"
            >
              {keyword}
            </span>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={handleCopy}
          className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-sm font-medium"
        >
          {copied ? '복사됨!' : '복사'}
        </button>
        <button
          onClick={handleDownload}
          className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-sm font-medium"
        >
          다운로드
        </button>
      </div>
    </div>
  );
}
