import { NextResponse } from 'next/server';
import { extractText } from '@/lib/extractText';
import { summarizeText } from '@/lib/openai';
import { checkRateLimit } from '@/lib/rateLimit';

const MAX_FILE_SIZE = 4.5 * 1024 * 1024;
const MAX_TEXT_LENGTH = 100_000;
const ALLOWED_TYPES = ['application/pdf', 'text/plain'];

function errorResponse(code: string, message: string, status: number) {
  return NextResponse.json({ error: { code, message } }, { status });
}

function isPdf(buffer: Buffer): boolean {
  return buffer.length >= 4 && buffer.toString('ascii', 0, 4) === '%PDF';
}

export async function POST(request: Request) {
  const startTime = Date.now();

  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown';
    if (!checkRateLimit(ip)) {
      return errorResponse('RATE_LIMITED', '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.', 429);
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const lengthParam = (formData.get('length') as string) ?? 'medium';
    const TARGET_CHARS: Record<string, number> = { short: 500, medium: 1000, long: 2000 };
    const targetChars = TARGET_CHARS[lengthParam] ?? 1000;

    if (!file) {
      return errorResponse('NO_FILE', '파일을 선택해주세요', 400);
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return errorResponse('INVALID_TYPE', 'PDF 또는 TXT 파일만 가능합니다', 400);
    }

    if (file.size > MAX_FILE_SIZE) {
      return errorResponse('FILE_TOO_LARGE', '4.5MB 이하 파일만 가능합니다', 400);
    }

    if (file.type === 'application/pdf') {
      const buffer = Buffer.from(await file.arrayBuffer());
      if (!isPdf(buffer)) {
        return errorResponse('INVALID_FILE', '유효하지 않은 PDF 파일입니다', 400);
      }
    }

    console.log(
      `[summarize] ${new Date().toISOString()} type=${file.type} size=${file.size}`
    );

    let text: string;
    try {
      text = await extractText(file);
    } catch (err) {
      console.error('[summarize] 텍스트 추출 실패:', err instanceof Error ? err.message : err);
      return errorResponse('EXTRACT_FAILED', '파일에서 텍스트를 추출할 수 없습니다', 500);
    }

    if (!text.trim()) {
      return errorResponse('EXTRACT_FAILED', '파일에서 텍스트를 추출할 수 없습니다', 500);
    }

    if (text.length > MAX_TEXT_LENGTH) {
      text = text.slice(0, MAX_TEXT_LENGTH);
    }

    try {
      const result = await summarizeText(text, targetChars);
      console.log(
        `[summarize] 완료 ${Date.now() - startTime}ms chars=${result.summary.length} target=${targetChars} keywords=${result.keywords.length}`
      );
      return NextResponse.json({
        summary: result.summary,
        keywords: result.keywords,
        charCount: result.summary.length,
      });
    } catch (err) {
      console.error('[summarize] OpenAI 호출 실패:', err instanceof Error ? err.message : err);
      return errorResponse('SUMMARIZE_FAILED', '요약 처리 중 오류가 발생했습니다', 500);
    }
  } catch (err) {
    console.error('[summarize] 처리 실패:', err instanceof Error ? err.message : err);
    return errorResponse('SUMMARIZE_FAILED', '요약 처리 중 오류가 발생했습니다', 500);
  }
}
