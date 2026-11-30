"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
const response_1 = require("../utils/response");
function errorHandler(err, _req, res, _next) {
    console.error('Unhandled Application Error:', err);
    // Multer Error Handling
    if (err.name === 'MulterError') {
        if (err.code === 'LIMIT_FILE_SIZE') {
            (0, response_1.sendError)(res, 'File size exceeds maximum allowed threshold of 15 MB.', 400);
            return;
        }
        (0, response_1.sendError)(res, `Media upload error: ${err.message}`, 400);
        return;
    }
    // Prisma Duplicate Key Error
    if (err.code === 'P2002') {
        const fields = err.meta?.target || [];
        (0, response_1.sendError)(res, `Unique constraint violation on field(s): ${fields.join(', ')}`, 409);
        return;
    }
    const statusCode = err.status || err.statusCode || 500;
    const message = err.message || 'Internal server error occurred';
    (0, response_1.sendError)(res, message, statusCode);
}
