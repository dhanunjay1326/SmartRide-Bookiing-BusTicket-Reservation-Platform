import http from 'node:http';
import app from './app.js';
import { config } from './config/index.js';
import { connectDatabase, closeDatabase } from './config/db.js';
import { initSocket } from './socket/index.js';
import { seedDatabase } from './seed/seedData.js';

async function start() {
  await connectDatabase();
  if (config.dbMode === 'memory' || process.env.SEED_ON_START === 'true') {
    const result = await seedDatabase();
    if (result.seeded) console.info('[seed] Demo data loaded');
  }
  const server = http.createServer(app);
  initSocket(server);

  server.listen(config.port, () => {
    console.info(`[server] http://localhost:${config.port}`);
    console.info(`[client] ${config.clientUrl}`);
    console.info(`[mode]  ${config.env}`);
  });

  const shutdown = async (signal) => {
    console.info(`[server] ${signal} received, shutting down`);
    server.close(async () => {
      await closeDatabase();
      process.exit(0);
    });
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch((error) => {
  console.error('[server] failed to start:', error);
  process.exit(1);
});
