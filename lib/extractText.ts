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
