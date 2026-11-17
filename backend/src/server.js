const { loadConfig } = require('./config');
const { createApp } = require('./app');

const config = loadConfig();
const app = createApp({ config });

app.listen(config.port, () => {
  console.log(`DevScope API listening on port ${config.port} (${config.nodeEnv})`);
  if (!config.githubToken) {
    console.warn('No GITHUB_TOKEN set: using GitHub\'s unauthenticated limit of 60 requests/hour.');
  }
});
