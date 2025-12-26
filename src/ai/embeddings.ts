import { gemini } from '../config/gemini.ts';

export async function embedText(text: string): Promise<number[]> {
  const model = gemini.getGenerativeModel({
    model: 'models/embedding-001'
  });

  const result = await model.embedContent(text);
  return result.embedding.values;
}
