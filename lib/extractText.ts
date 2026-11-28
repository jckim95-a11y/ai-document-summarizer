// pdfjs-dist가 서버 환경에서 DOMMatrix 등 브라우저 API를 참조하므로 polyfill 필요
if (typeof globalThis.DOMMatrix === 'undefined') {
  // @ts-expect-error 텍스트 추출 전용 최소 polyfill
  globalThis.DOMMatrix = class DOMMatrix { constructor() {} };
}
if (typeof globalThis.Path2D === 'undefined') {
  // @ts-expect-error 텍스트 추출 전용 최소 polyfill
  globalThis.Path2D = class Path2D { constructor() {} };
}
if (typeof globalThis.ImageData === 'undefined') {
  // @ts-expect-error 텍스트 추출 전용 최소 polyfill
  globalThis.ImageData = class ImageData { constructor() {} };
}

import { PDFParse } from 'pdf-parse';

export async function extractText(file: File): Promise<string> {
  if (file.type === 'text/plain') {
    return await file.text();
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const parser = new PDFParse({ data: new Uint8Array(buffer) });
  const result = await parser.getText();
  await parser.destroy();
  return result.text;
}
