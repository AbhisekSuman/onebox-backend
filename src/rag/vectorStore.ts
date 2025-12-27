import cosineSimilarity from "cosine-similarity";

type VectorDoc = {
  text: string;
  vector: number[];
};

const store: VectorDoc[] = [];

/**
 * Simple embedding: word-frequency vector
 * (lightweight but REAL)
 */
function embed(text: string): number[] {
  const words = text.toLowerCase().split(/\W+/);
  const freq: Record<string, number> = {};

  words.forEach(w => {
    freq[w] = (freq[w] || 0) + 1;
  });

  return Object.values(freq);
}

export function addToVectorStore(text: string) {
  store.push({
    text,
    vector: embed(text)
  });
}

export function queryVectorStore(query: string, topK = 2): string[] {
  const queryVec = embed(query);

  return store
    .map(doc => ({
      text: doc.text,
      score: cosineSimilarity(queryVec, doc.vector)
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map(d => d.text);
}
