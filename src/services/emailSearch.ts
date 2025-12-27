// src/services/emailSearch.ts
export interface EmailSearchParams {
  query?: string;
  account?: string;
  folder?: string;
  category?: string;
  page?: number;
  limit?: number;
}


import elastic from '../config/elastic';

const INDEX_NAME = 'emails';

export async function searchEmails(params: EmailSearchParams) {
  const {
    query,
    account,
    folder,
    category,
    page = 1,
    limit = 20
  } = params;

  const must: any[] = [];
  const filter: any[] = [];

  // 🔍 Full-text search
  if (query) {
    must.push({
      multi_match: {
        query,
        fields: ['subject', 'body']
      }
    });
  }

  // 🎯 Filters
  if (account) filter.push({ term: { account } });
  if (folder) filter.push({ term: { folder } });
  if (category) filter.push({ term: { category } });

  const from = (page - 1) * limit;

  const response = await elastic.search({
    index: INDEX_NAME,
    from,
    size: limit,
    sort: [{ date: { order: 'desc' } }],
    query: {
      bool: {
        must: must.length ? must : [{ match_all: {} }],
        filter
      }
    }
  });

  return {
    total: response.hits.total,
    emails: response.hits.hits.map((hit: any) => ({
      id: hit._id,
      ...hit._source
    }))
  };
}
