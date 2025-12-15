const express = require('express');
const router = express.Router();
const elastic = require('./config/elastic');

// Health
router.get('/health', (req, res) => {
  res.json({ status: 'Backend is running 🚀' });
});

// Get emails
router.get('/emails', async (req, res) => {
  const { account, folder } = req.query;

  const query = {
    bool: {
      must: [],
      filter: []
    }
  };

  if (account) {
    query.bool.filter.push({ term: { account } });
  }

  if (folder) {
    query.bool.filter.push({ term: { folder } });
  }

  const result = await elastic.search({
    index: 'emails',
    size: 50,
    query
  });

  res.json(result.hits.hits.map(hit => hit._source));
});

router.get('/emails/search', async (req, res) => {
  const { q } = req.query;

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


module.exports = router;
