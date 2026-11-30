"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const path_1 = __importDefault(require("path"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const env_1 = require("./config/env");
const routes_1 = __importDefault(require("./routes"));
const swagger_1 = require("./docs/swagger");
const errorHandler_1 = require("./middleware/errorHandler");
const rateLimiter_1 = require("./middleware/rateLimiter");
const response_1 = require("./utils/response");
exports.app = (0, express_1.default)();
// Security and CORS
exports.app.use((0, helmet_1.default)({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
exports.app.use((0, cors_1.default)({
    origin: (origin, callback) => {
        // Allow localhost, Vite dev server, and configured CORS_ORIGIN
        if (!origin || origin.includes('localhost') || origin.includes('127.0.0.1')) {
            callback(null, true);
        }
        else {
            callback(null, true);
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));
// Body parsers
exports.app.use(express_1.default.json({ limit: '15mb' }));
exports.app.use(express_1.default.urlencoded({ extended: true, limit: '15mb' }));
// Static uploads serving
const uploadsPath = path_1.default.resolve(process.cwd(), env_1.env.UPLOAD_DIR);
exports.app.use('/uploads', express_1.default.static(uploadsPath));
// Swagger Documentation UI
exports.app.use('/api/docs', swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swagger_1.swaggerSpec));
exports.app.get('/api/docs.json', (_req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swagger_1.swaggerSpec);
});
// Health Checks
exports.app.get('/health', (_req, res) => {
    (0, response_1.sendSuccess)(res, {
        status: 'ONLINE',
        service: 'Fix My City REST API',
        timestamp: new Date().toISOString(),
        environment: env_1.env.NODE_ENV,
    });
});
exports.app.get('/api/v1/health', (_req, res) => {
    (0, response_1.sendSuccess)(res, {
        status: 'ONLINE',
        service: 'Fix My City REST API',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
    });
});
// Mount V1 API Routes with Rate Limiting
exports.app.use('/api/v1', rateLimiter_1.apiRateLimiter, routes_1.default);
// 404 handler
exports.app.use((req, res) => {
    (0, response_1.sendError)(res, `Route not found: ${req.method} ${req.originalUrl}`, 404);
});
// Global Error Handler
exports.app.use(errorHandler_1.errorHandler);
exports.default = exports.app;
