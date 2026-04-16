import app from './app';
import { PrismaClient } from '@prisma/client';
import { logger } from './utils/logger';

const PORT = process.env.PORT || 5000;
export const prisma = new PrismaClient();

async function startServer() {
  try {
    await prisma.$connect();
    logger.info('✅ Connected to database successfully');
    
    app.listen(PORT, () => {
      logger.info(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

process.on('SIGINT', async () => {
  await prisma.$disconnect();
  logger.info('Database disconnected on SIGINT');
  process.exit(0);
});
