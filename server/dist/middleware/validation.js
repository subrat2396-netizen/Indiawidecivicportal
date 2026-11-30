"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateBody = validateBody;
exports.validateQuery = validateQuery;
const zod_1 = require("zod");
const response_1 = require("../utils/response");
function validateBody(schema) {
    return (req, res, next) => {
        try {
            req.body = schema.parse(req.body);
            next();
        }
        catch (error) {
            if (error instanceof zod_1.ZodError) {
                const issues = error.issues.map((i) => ({
                    field: i.path.join('.'),
                    message: i.message,
                }));
                (0, response_1.sendError)(res, 'Validation failed for request payload', 400, issues);
                return;
            }
            (0, response_1.sendError)(res, 'Invalid request payload', 400);
        }
    };
}
function validateQuery(schema) {
    return (req, res, next) => {
        try {
            req.query = schema.parse(req.query);
            next();
        }
        catch (error) {
            if (error instanceof zod_1.ZodError) {
                const issues = error.issues.map((i) => ({
                    field: i.path.join('.'),
                    message: i.message,
                }));
                (0, response_1.sendError)(res, 'Validation failed for query parameters', 400, issues);
                return;
            }
            (0, response_1.sendError)(res, 'Invalid query parameters', 400);
        }
    };
}
