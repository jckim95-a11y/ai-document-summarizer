import { NextResponse } from 'next/server';
import { extractText } from '@/lib/extractText';
import { summarizeText } from '@/lib/openai';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = ['application/pdf', 'text/plain'];

function errorResponse(code: string, message: string, status: number) {
  return NextResponse.json({ error: { code, message } }, { status });
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return errorResponse('NO_FILE', '파일을 선택해주세요', 400);
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return errorResponse('INVALID_TYPE', 'PDF 또는 TXT 파일만 가능합니다', 400);
    }

    if (file.size > MAX_FILE_SIZE) {
      return errorResponse('FILE_TOO_LARGE', '10MB 이하 파일만 가능합니다', 400);
    }

    let text: string;
    try {
      text = await extractText(file);
    } catch {
      return errorResponse('EXTRACT_FAILED', '파일에서 텍스트를 추출할 수 없습니다', 500);
    }

    if (!text.trim()) {
      return errorResponse('EXTRACT_FAILED', '파일에서 텍스트를 추출할 수 없습니다', 500);
    }

    try {
      const result = await summarizeText(text);
      return NextResponse.json(result);
    } catch {
      return errorResponse('SUMMARIZE_FAILED', '요약 처리 중 오류가 발생했습니다', 500);
    }
  } catch {
    return errorResponse('SUMMARIZE_FAILED', '요약 처리 중 오류가 발생했습니다', 500);
  }
}
