import { app } from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';
import { HierarchyInitService } from './services/hierarchyInitService';
import { EscalationService } from './services/escalationService';

const PORT = env.PORT || 5000;

async function bootstrap() {
  try {
    // Verify database connection
    await prisma.$connect();
    console.log('✅ Connected to SQLite / PostgreSQL database via Prisma ORM');

    // Initialize Hierarchy, Standard Departments, Designations & SLA rules
    try {
      await HierarchyInitService.initializeDefaults();
      console.log('🏛️ Municipal hierarchy, departments, and SLA rules provisioned');
    } catch (hErr) {
      console.warn('Hierarchy init warning:', hErr);
    }

    const server = app.listen(PORT, () => {
      console.log(`🚀 Fix My City API server running on http://localhost:${PORT}`);
      console.log(`📖 Interactive OpenAPI / Swagger Docs at http://localhost:${PORT}/api/docs`);
      console.log(`🩺 Health Check endpoint at http://localhost:${PORT}/health`);
    });

    // Background SLA Escalation Monitoring Engine
    const escalationInterval = setInterval(async () => {
      try {
        const result = await EscalationService.checkAndProcessEscalations();
        if (result.processedCount > 0) {
          console.log(`⏰ SLA Engine: Escalated ${result.processedCount} overdue complaint(s)`);
        }
      } catch (err) {
        console.error('Error running SLA escalation check:', err);
      }
    }, 60000); // Scans every 60 seconds

    // Graceful Shutdown
    const shutdown = async () => {
      console.log('\nGracefully shutting down Fix My City server...');
      clearInterval(escalationInterval);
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
