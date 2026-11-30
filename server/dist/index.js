"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = require("./app");
const env_1 = require("./config/env");
const prisma_1 = require("./config/prisma");
const PORT = env_1.env.PORT || 5000;
async function bootstrap() {
    try {
        // Verify database connection
        await prisma_1.prisma.$connect();
        console.log('✅ Connected to SQLite / PostgreSQL database via Prisma ORM');
        const server = app_1.app.listen(PORT, () => {
            console.log(`🚀 Fix My City API server running on http://localhost:${PORT}`);
            console.log(`📖 Interactive OpenAPI / Swagger Docs at http://localhost:${PORT}/api/docs`);
            console.log(`🩺 Health Check endpoint at http://localhost:${PORT}/health`);
        });
        // Graceful Shutdown
        const shutdown = async () => {
            console.log('\nGracefully shutting down Fix My City server...');
            server.close(async () => {
                await prisma_1.prisma.$disconnect();
                console.log('Database connection closed. Process exited.');
                process.exit(0);
            });
        };
        process.on('SIGINT', shutdown);
        process.on('SIGTERM', shutdown);
    }
    catch (error) {
        console.error('❌ Failed to start server:', error);
        await prisma_1.prisma.$disconnect();
        process.exit(1);
    }
}
bootstrap();
