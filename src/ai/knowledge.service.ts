import { qdrant } from '../config/qdrant';
import crypto from 'crypto';

const COLLECTION_NAME = 'reply_knowledge';

export async function initKnowledgeCollection() {
  const collections = await qdrant.getCollections();
  const exists = collections.collections.find(c => c.name === COLLECTION_NAME);

  if (!exists) {
    await qdrant.createCollection(COLLECTION_NAME, {
      vectors: {
        size: 768,
        distance: 'Cosine'
      }
    });
    console.log('🧠 Knowledge collection created');
  }
}

export async function addKnowledge(text: string) {
  const vector = await embedText(text);

  await qdrant.upsert(COLLECTION_NAME, {
    points: [
      {
        id: Date.now(),
        vector,
        payload: { text }
      }
    ]
  });

  console.log('📚 Knowledge added:', text);
}

function embedText(text: string): number[] {
  const hash = crypto.createHash('sha256').update(text).digest();

  const VECTOR_SIZE = 768;
  const vector: number[] = [];

  for (let i = 0; i < VECTOR_SIZE; i++) {
    vector.push(hash[i % hash.length] / 255);
  }

  return vector;
}
export async function findRelevantKnowledge(emailText: string): Promise<string | null> {
  const vector = await embedText(emailText);

  const result = await qdrant.search(COLLECTION_NAME, {
    vector,
    limit: 1
  });

  if (!result.length) return null;
  return (result[0].payload as any)?.text ?? null;
}
