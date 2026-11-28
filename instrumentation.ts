export async function register() {
  // pdfjs-dist가 서버 환경에서 브라우저 전용 API를 참조하므로, 모듈 로드 전에 polyfill 등록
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
}
