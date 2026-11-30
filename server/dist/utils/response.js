"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendSuccess = sendSuccess;
exports.sendError = sendError;
function sendSuccess(res, data, message, statusCode = 200) {
    const payload = {
        data,
        success: true,
        message,
        timestamp: new Date().toISOString(),
        isMockData: false, // Live Database Backend response
    };
    return res.status(statusCode).json(payload);
}
function sendError(res, message, statusCode = 400, details) {
    return res.status(statusCode).json({
        success: false,
        message,
        details,
        timestamp: new Date().toISOString(),
        isMockData: false,
    });
}
