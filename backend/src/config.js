const toInt = (value, fallback) => {
  const n = parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

// Reads configuration from environment variables (with safe defaults for local development).
function loadConfig(env = process.env) {
  return {
    port: toInt(env.PORT, 5000),
    githubToken: env.GITHUB_TOKEN || '',
    corsOrigins: (env.CORS_ORIGIN || 'http://localhost:3000')
      .split(',')
      .map((o) => o.trim().replace(/\/$/, ''))
      .filter(Boolean),
    cacheTtlMs: toInt(env.CACHE_TTL_SECONDS, 300) * 1000,
    suggestTtlMs: toInt(env.SUGGEST_TTL_SECONDS, 600) * 1000,
    trendingTtlMs: toInt(env.TRENDING_TTL_SECONDS, 3600) * 1000,
    rateLimitPerMin: toInt(env.RATE_LIMIT_PER_MIN, 60),
    nodeEnv: env.NODE_ENV || 'development',
  };
}

module.exports = { loadConfig };
