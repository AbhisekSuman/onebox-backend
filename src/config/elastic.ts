import { Client } from '@elastic/elasticsearch';

const elastic = new Client({
  node: 'http://localhost:9200'
});

const INDEX_NAME = 'emails';

export async function ensureEmailIndex() {
  const exists = await elastic.indices.exists({ index: INDEX_NAME });

  if (exists) {
    console.log('📦 Elasticsearch index already exists');
    return;
  }

  console.log('📦 Creating Elasticsearch index with mapping...');

  await elastic.indices.create({
    index: INDEX_NAME,
    mappings: {
      properties: {
        subject: { type: 'text' },
        body: { type: 'text' },

        from: { type: 'keyword' },
        to: { type: 'keyword' },

        account: { type: 'keyword' },
        folder: { type: 'keyword' },
        category: { type: 'keyword' },

        date: { type: 'date' }
      }
    }
  });

  console.log('✅ Elasticsearch index created');
}

export default elastic;
