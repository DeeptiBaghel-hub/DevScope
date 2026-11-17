const express = require('express');

function metaRouter({ github }) {
  const router = express.Router();

  // Liveness probe (used by the hosting platform and for quick manual checks).
  router.get('/health', (req, res) => {
    res.json({ status: 'ok', uptimeSeconds: Math.round(process.uptime()) });
  });

  // Remaining GitHub API budget for the server's token, shown in the UI.
  router.get('/rate-limit', async (req, res, next) => {
    try {
      const { rate } = await github.getRateLimit();
      res.json({ remaining: rate.remaining, limit: rate.limit, resetAt: rate.reset });
    } catch (err) {
      next(err);
    }
  });

  return router;
}

module.exports = metaRouter;
