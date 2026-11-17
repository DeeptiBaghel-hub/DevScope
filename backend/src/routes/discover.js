const express = require('express');
const HttpError = require('../utils/HttpError');
const { PERIOD_DAYS } = require('../services/discoverService');

// Letters, digits, and the symbols used by language names (C++, C#, F#, Objective-C, "Jupyter Notebook").
const LANGUAGE_RE = /^[A-Za-z0-9#+.\- ]{1,30}$/;
const SUGGEST_RE = /^[a-z0-9-]{2,39}$/i;

function discoverRouter({ discoverService }) {
  const router = express.Router();

  // GET /api/search/users?q=oct  ->  up to 6 username suggestions
  router.get('/search/users', async (req, res, next) => {
    try {
      const q = String(req.query.q || '').trim();
      if (!SUGGEST_RE.test(q)) {
        throw new HttpError(400, 'invalid_query', 'Type at least 2 characters (letters, digits or hyphens).');
      }
      const { data, cache } = await discoverService.suggestUsers(q);
      res.set('X-Cache', cache);
      res.json({ items: data });
    } catch (err) {
      next(err);
    }
  });

  // GET /api/trending?language=Python&period=week  ->  most-starred new repos
  router.get('/trending', async (req, res, next) => {
    try {
      const period = String(req.query.period || 'week');
      const language = String(req.query.language || '').trim();
      if (!PERIOD_DAYS[period]) throw new HttpError(400, 'invalid_period', 'period must be day, week or month.');
      if (language && !LANGUAGE_RE.test(language)) throw new HttpError(400, 'invalid_language', 'Unsupported language value.');
      const { data, cache } = await discoverService.trending({ language, period });
      res.set('X-Cache', cache);
      res.json({ period, language: language || null, items: data });
    } catch (err) {
      next(err);
    }
  });

  return router;
}

module.exports = discoverRouter;
