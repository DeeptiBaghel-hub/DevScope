const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const TtlCache = require('./utils/TtlCache');
const HttpError = require('./utils/HttpError');
const { createGithubClient } = require('./services/githubClient');
const { createProfileService } = require('./services/profileService');
const { createDiscoverService } = require('./services/discoverService');
const usersRouter = require('./routes/users');
const discoverRouter = require('./routes/discover');
const metaRouter = require('./routes/meta');
const { notFound, errorHandler } = require('./middleware/errorHandler');

// App factory: dependencies are passed in, so tests can inject a fake GitHub client.
function createApp({ config, github = createGithubClient({ token: config.githubToken }) }) {
  const app = express();
  const cache = new TtlCache({ ttlMs: config.cacheTtlMs });
  const profileService = createProfileService({ github, cache });
  const discoverService = createDiscoverService({
    github,
    suggestCache: new TtlCache({ ttlMs: config.suggestTtlMs, maxEntries: 500 }),
    trendingCache: new TtlCache({ ttlMs: config.trendingTtlMs, maxEntries: 100 }),
  });

  app.set('trust proxy', 1); // correct client IPs behind Render/Vercel proxies (needed for rate limiting)
  app.disable('x-powered-by');
  app.use(helmet());
  app.use(
    cors({
      origin(origin, cb) {
        // Allow same-origin tools (no Origin header) and the configured frontends only.
        if (!origin || config.corsOrigins.includes(origin)) return cb(null, true);
        return cb(new HttpError(403, 'cors_blocked', 'Origin not allowed.'));
      },
      exposedHeaders: ['X-Cache'],
    })
  );
  app.use(
    '/api',
    rateLimit({
      windowMs: 60 * 1000,
      limit: config.rateLimitPerMin,
      standardHeaders: true,
      legacyHeaders: false,
      handler: (req, res, next) => next(new HttpError(429, 'too_many_requests', 'Too many requests. Slow down a little.')),
    })
  );

  app.use('/api/users', usersRouter({ profileService }));
  app.use('/api', discoverRouter({ discoverService }));
  app.use('/api', metaRouter({ github }));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
