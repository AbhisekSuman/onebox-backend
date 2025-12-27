import { Router } from 'express';
import { searchEmails } from '../services/emailSearch';

const router = Router();

/**
 * GET /emails
 * List emails with optional filters
 */
router.get('/', async (req, res) => {
  try {
    const result = await searchEmails({
      query: req.query.q as string,
      account: req.query.account as string,
      folder: req.query.folder as string,
      category: req.query.category as string,
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 20
    });

    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch emails' });
  }
});

export default router;
