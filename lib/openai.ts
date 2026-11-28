import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  timeout: 30000,
});

const SYSTEM_PROMPT = `당신은 문서 요약 전문가입니다. 아래 규칙을 반드시 지켜주세요.
1. 요약은 원문 대비 20% 이내 길이로 작성합니다.
2. 결과는 항상 한국어로 출력합니다.
3. 원문에 없는 내용을 지어내지(hallucination) 않습니다.
4. 핵심 키워드는 3~7개로 제한하며, 원문에 실제로 등장하는 단어·구문만 추출합니다.

반드시 아래 JSON 형식으로만 응답하세요:
{
  "summary": "요약문",
  "keywords": ["키워드1", "키워드2", ...]
}`;

export async function summarizeText(
  text: string
): Promise<{ summary: string; keywords: string[] }> {
  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: `다음 문서를 요약해주세요.\n\n---\n${text}\n---` },
    ],
    response_format: { type: 'json_object' },
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error('SUMMARIZE_FAILED');
  }

  const result = JSON.parse(content);
  return { summary: result.summary, keywords: result.keywords };
}
