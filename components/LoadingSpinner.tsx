'use client';

import { useEffect, useState } from 'react';

export default function LoadingSpinner() {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setElapsed(s => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center py-10">
      <div className="w-10 h-10 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
      <p className="mt-4 text-gray-600 dark:text-gray-300 text-sm">
        요약 중... {elapsed}초
      </p>
      {elapsed >= 15 && (
        <p className="mt-1 text-gray-400 dark:text-gray-500 text-xs">
          긴 문서는 시간이 더 걸릴 수 있습니다
        </p>
      )}
    </div>
  );
}
