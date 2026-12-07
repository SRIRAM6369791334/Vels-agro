import path from 'node:path';
import { fileURLToPath } from 'node:url';
import app from './src/app.js';
import env from './src/config/env.js';
import { initDB, closePool } from './src/config/db.js';
import { seedSuperadmin } from './src/config/seedSuperadmin.js';
import { disconnectPrisma } from './src/config/prismaClient.js';
import { productionWarnings } from './src/config/customerEnv.js';

const PORT = env.PORT;

async function startServer() {
  const server = app.listen(PORT, '0.0.0.0', async () => {
    console.log(`🚀 Server running on http://0.0.0.0:${PORT} [${env.NODE_ENV}]`);
    if (env.isProduction) {
      productionWarnings().forEach((warning) => console.warn(`⚠️ Customer API: ${warning}`));
    }
    const dbConnected = await initDB();
    if (dbConnected) {
      await seedSuperadmin();
    }
  });

  const handleShutdown = async (signal) => {
    console.log(`\n🛑 Received ${signal}. Starting graceful shutdown...`);
    server.close(async () => {
      console.log('HTTP Server closed.');
      await closePool();
      await disconnectPrisma();
      console.log('✅ Graceful shutdown completed. Exiting process.');
      process.exit(0);
    });

    setTimeout(() => {
      console.error('❌ Forcefully shutting down due to timeout.');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => handleShutdown('SIGTERM'));
  process.on('SIGINT', () => handleShutdown('SIGINT'));

  return server;
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  await startServer();
}

export default app;
