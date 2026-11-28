# AI 문서 요약 서비스

PDF 또는 TXT 문서를 업로드하면 AI(OpenAI gpt-4o-mini)가 **한국어 요약**과 **핵심 키워드(3~7개)**를 추출해주는 웹 서비스입니다.

## 주요 기능

- **문서 업로드**: 드래그 앤 드롭 또는 버튼 클릭으로 PDF/TXT 파일 업로드 (4.5MB 이하)
- **AI 요약**: 원문 대비 20% 이내 길이로 한국어 요약문 생성
- **키워드 추출**: 원문에 실제 등장하는 핵심 키워드 3~7개 추출
- **복사/다운로드**: 요약 결과를 클립보드 복사 또는 .txt 파일로 다운로드

## 기술 스택

| 기술 | 역할 |
|------|------|
| Next.js (App Router) | 프론트엔드 + API Route |
| OpenAI API (gpt-4o-mini) | 문서 요약 및 키워드 추출 |
| Tailwind CSS | 스타일링 |
| pdf-parse | PDF 텍스트 추출 |

## 시작하기

```bash
# 의존성 설치
npm install

# 환경변수 설정
# .env 파일에 OPENAI_API_KEY를 추가하세요
echo "OPENAI_API_KEY=your_key_here" > .env

# 개발 서버 실행
npm run dev
```

브라우저에서 `http://localhost:3000`으로 접속합니다.

## 프로젝트 문서

- [PRD.md](PRD.md) — 기획서 (추진 배경, 목표, 기능 정의)
- [PLAN.md](PLAN.md) — 개발 계획서 (성공 기준, 작업 순서, 리스크)
- [DESIGN.md](DESIGN.md) — 설계서 (화면 구성, 데이터 흐름, API 설계)
- [CHECK.md](CHECK.md) — 점검 결과 (Gap 분석, 보안 점검, 빌드 결과)

## 배포

Vercel로 배포되어 있습니다. `OPENAI_API_KEY` 환경변수 설정이 필요합니다.
