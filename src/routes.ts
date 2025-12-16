import express, { Request, Response } from 'express';
import elastic from './config/elastic';

const router = express.Router();

// Health
router.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'Backend is running 🚀' });
});

// Get emails
router.get('/emails', async (req: Request, res: Response) => {
  const { account, folder } = req.query;

  const query: any = {
    bool: {
      must: [],
      filter: []
    }
  };

  if (typeof account === 'string') {
    query.bool.filter.push({ term: { account } });
  }

  if (typeof folder === 'string') {
    query.bool.filter.push({ term: { folder } });
  }

  const result = await elastic.search({
    index: 'emails',
    size: 50,
    query
  });

  res.json(result.hits.hits.map(hit => hit._source));
});

router.get('/emails/search', async (req: Request, res: Response) => {
  const { q } = req.query;

  if (typeof q !== 'string') {
    return res.status(400).json({ error: 'q must be a string' });
  }

  const result = await elastic.search({
    index: 'emails',
    query: {
      multi_match: {
        query: q,
        fields: ['subject', 'body']
      }
    }
  });

  res.json(result.hits.hits.map(hit => hit._source));
});


export default router;
