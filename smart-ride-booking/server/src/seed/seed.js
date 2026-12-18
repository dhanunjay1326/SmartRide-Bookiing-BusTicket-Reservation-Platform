import { connectDatabase, closeDatabase } from '../config/db.js';
import { seedDatabase } from './seedData.js';
import { config } from '../config/index.js';

const force = process.argv.includes('--force');

await connectDatabase();
try {
  const result = await seedDatabase({ force });
  console.info('[seed]', result);
} catch (error) {
  console.error('[seed] failed:', error);
  process.exitCode = 1;
} finally {
  await closeDatabase();
  if (config.dbMode === 'memory') {
    console.warn('[seed] In-memory mode: data is seeded automatically when the server starts.');
  }
}
