import express, { Request, Response } from 'express';
import elastic from './config/elastic';
import { findRelevantKnowledge } from './ai/knowledge.service';
import { generateReply } from './ai/reply.generator';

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


// POST /api/emails/suggest-reply
router.post('/emails/suggest-reply', async (req, res) => {
  const { emailText } = req.body;

  if (!emailText) {
    return res.status(400).json({ error: 'emailText is required' });
  }

  const rule = await findRelevantKnowledge(emailText);

  if (!rule) {
    return res.json({
      reply: 'Thank you for your message. I will get back to you shortly.'
    });
  }

  const reply = await generateReply(emailText, rule);
  res.json({ reply });
});

export default router;
