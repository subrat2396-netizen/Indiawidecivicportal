import { app } from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';

const PORT = env.PORT || 5000;

async function bootstrap() {
  try {
    // Verify database connection
    await prisma.$connect();
    console.log('✅ Connected to SQLite / PostgreSQL database via Prisma ORM');

    const server = app.listen(PORT, () => {
      console.log(`🚀 Fix My City API server running on http://localhost:${PORT}`);
      console.log(`📖 Interactive OpenAPI / Swagger Docs at http://localhost:${PORT}/api/docs`);
      console.log(`🩺 Health Check endpoint at http://localhost:${PORT}/health`);
    });

    // Graceful Shutdown
    const shutdown = async () => {
      console.log('\nGracefully shutting down Fix My City server...');
      server.close(async () => {
        await prisma.$disconnect();
        console.log('Database connection closed. Process exited.');
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

bootstrap();
