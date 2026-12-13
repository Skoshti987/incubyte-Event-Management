const app = require('./src/app');
const connectDB = require('./src/config/db');
const env = require('./src/config/env');
const { ensureDefaultSeed } = require('./src/seeds/autoSeed');

async function startServer() {
  try {
    await connectDB();
    console.log(`Connected to MongoDB: ${env.mongoUri}`);
    await ensureDefaultSeed();

    app.listen(env.port, () => {
      console.log(`EventFlow server (${env.nodeEnv}) listening on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('Failed to start EventFlow server:', err.message);
    process.exit(1);
  }
}

startServer();
