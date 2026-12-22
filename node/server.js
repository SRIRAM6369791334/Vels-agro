import path from 'node:path';
import { fileURLToPath } from 'node:url';
import app from './src/app.js';
import env from './src/config/env.js';
import { initDB, closePool } from './src/config/db.js';
import { seedSuperadmin } from './src/config/seedSuperadmin.js';
import { disconnectPrisma } from './src/config/prismaClient.js';
import customerEnv, { productionWarnings } from './src/config/customerEnv.js';
import { startUnpaidOrderSweeper } from './src/services/orderService.js';
import { startWelcomeWorker } from './src/services/notificationService.js';

const PORT = env.PORT;

async function startServer() {
  const dbConnected = await initDB();
  if (!dbConnected && env.isProduction) {
    console.error('❌ Fatal: Database connection failed on startup in production. Exiting.');
    process.exit(1);
  }
  if (dbConnected) {
    await seedSuperadmin();
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on http://0.0.0.0:${PORT} [${env.NODE_ENV}]`);
    if (env.isProduction) {
      if (customerEnv.emailOnly) console.info('Customer OTP: email only. SMS and development codes disabled.');
      productionWarnings().forEach((warning) => console.warn(`⚠️ Customer API: ${warning}`));
    }
  });

  // Unpaid online orders give their stock back after the payment window (every minute).
  const stopSweeper = dbConnected ? startUnpaidOrderSweeper() : () => {};
  const stopWelcome = dbConnected ? startWelcomeWorker() : () => {};

  server.keepAliveTimeout = 65000;
  server.headersTimeout = 66000;

  let shuttingDown = false;
  const handleShutdown = async (signal, exitCode = 0) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`\n🛑 Received ${signal}. Starting graceful shutdown...`);

    const forceTimer = setTimeout(() => {
      console.error('❌ Forcefully shutting down due to timeout.');
      process.exit(1);
    }, 10000);
    forceTimer.unref();

    stopSweeper();
    stopWelcome();
    server.close(async () => {
      clearTimeout(forceTimer);
      console.log('HTTP Server closed.');
      await closePool();
      await disconnectPrisma();
      console.log('✅ Graceful shutdown completed. Exiting process.');
      process.exit(exitCode);
    });
  };

  process.on('SIGTERM', () => handleShutdown('SIGTERM', 0));
  process.on('SIGINT', () => handleShutdown('SIGINT', 0));
  process.on('unhandledRejection', (reason) => {
    console.error('❌ Unhandled Promise Rejection:', reason);
    if (env.isProduction) {
      handleShutdown('unhandledRejection', 1);
    }
  });
  process.on('uncaughtException', (err) => {
    console.error('❌ Uncaught Exception:', err);
    handleShutdown('uncaughtException', 1);
  });

  return server;
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  await startServer();
}

export default app;
