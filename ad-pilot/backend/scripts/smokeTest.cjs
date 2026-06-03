process.env.NODE_ENV = 'test';
process.env.PORT = '0';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/ad-pilot-smoke?serverSelectionTimeoutMS=500';
process.env.SESSION_SECRET = 'smoke-test-secret';
process.env.FRONTEND_URL = 'http://localhost:5173';
process.env.GOOGLE_CLIENT_ID = 'smoke-client-id';
process.env.GOOGLE_CLIENT_SECRET = 'smoke-client-secret';
process.env.GOOGLE_REDIRECT_URI = 'http://localhost:5000/api/auth/google/callback';
process.env.GOOGLE_ADS_DEVELOPER_TOKEN = 'smoke-developer-token';
process.env.GOOGLE_ADS_TEST_MODE = 'true';
process.env.BASIC_ACCESS_APPROVED = 'false';
process.env.TOKEN_ENCRYPTION_KEY = '12345678901234567890123456789012';

const { createApp } = require('../dist/app');

async function main() {
  const app = createApp();
  const server = app.listen(0);

  try {
    await new Promise((resolve) => server.once('listening', resolve));
    const { port } = server.address();
    const response = await fetch(`http://127.0.0.1:${port}/api/health`);
    const body = await response.json();

    if (!response.ok || body.status !== 'ok' || body.service !== 'Ad Pilot API') {
      throw new Error(`Unexpected health response: ${response.status} ${JSON.stringify(body)}`);
    }

    console.log('Backend smoke test passed: GET /api/health');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
