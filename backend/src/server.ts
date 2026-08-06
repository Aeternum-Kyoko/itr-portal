import { app } from './app';
import { logger } from './utils/logger.utils';
import prisma from './config/database';

const PORT = process.env.PORT || 5000;

// ─── Start Server ─────────────────────────────────────────────────────────
const server = app.listen(PORT, () => {
  logger.info(`🚀 CAOS Backend running on port ${PORT}`);
  logger.info(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
});

// ─── Graceful Shutdown ────────────────────────────────────────────────────
async function gracefulShutdown(signal: string) {
  logger.info(`\n${signal} received. Shutting down gracefully...`);
  server.close(async () => {
    logger.info('✅ HTTP server closed.');
    try {
      await prisma.$disconnect();
      logger.info('✅ Database disconnected.');
      process.exit(0);
    } catch (err) {
      logger.error('❌ Error during disconnect:', err);
      process.exit(1);
    }
  });

  // Force close after 30s
  setTimeout(() => {
    logger.error('⚠️ Forcing shutdown after 30s timeout.');
    process.exit(1);
  }, 30000);
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

export default app;
