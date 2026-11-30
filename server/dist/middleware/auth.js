"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateToken = authenticateToken;
exports.optionalAuth = optionalAuth;
exports.requireRole = requireRole;
exports.requireVerifiedWorker = requireVerifiedWorker;
const jwt_1 = require("../utils/jwt");
const prisma_1 = require("../config/prisma");
const response_1 = require("../utils/response");
async function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        (0, response_1.sendError)(res, 'Authentication token required. Please sign in.', 401);
        return;
    }
    const token = authHeader.split(' ')[1];
    const decoded = (0, jwt_1.verifyToken)(token);
    if (!decoded) {
        (0, response_1.sendError)(res, 'Invalid or expired session token. Please sign in again.', 401);
        return;
    }
    const user = await prisma_1.prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
            id: true,
            email: true,
            name: true,
            role: true,
            roleLabel: true,
            verificationStatus: true,
            cityId: true,
            departmentId: true,
        },
    });
    if (!user) {
        (0, response_1.sendError)(res, 'User account no longer exists.', 401);
        return;
    }
    req.user = user;
    next();
}
async function optionalAuth(req, _res, next) {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        const decoded = (0, jwt_1.verifyToken)(token);
        if (decoded) {
            const user = await prisma_1.prisma.user.findUnique({
                where: { id: decoded.userId },
                select: {
                    id: true,
                    email: true,
                    name: true,
                    role: true,
                    roleLabel: true,
                    verificationStatus: true,
                    cityId: true,
                    departmentId: true,
                },
            });
            if (user)
                req.user = user;
        }
    }
    next();
}
/**
 * Enforces role-based permissions at the backend API level.
 */
function requireRole(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user) {
            (0, response_1.sendError)(res, 'Authentication required', 401);
            return;
        }
        const userRole = req.user.role;
        const isSuperAdmin = userRole === 'super_admin';
        // Super Admin has access to all administrative actions
        if (isSuperAdmin) {
            next();
            return;
        }
        // Role category aliases
        const hasRole = allowedRoles.some((role) => {
            if (role === 'worker')
                return userRole.startsWith('worker_');
            if (role === 'admin')
                return userRole === 'dept_admin' || userRole === 'super_admin';
            return userRole === role;
        });
        if (!hasRole) {
            (0, response_1.sendError)(res, `Access denied. Role '${req.user.roleLabel}' is not authorized for this action.`, 403);
            return;
        }
        next();
    };
}
/**
 * Worker Authorization Rule (Requirement 2 & 4):
 * Worker accounts must remain pending until verified by department or administrator.
 * Unverified workers cannot accept, dispatch, or resolve work orders.
 */
function requireVerifiedWorker(req, res, next) {
    if (!req.user) {
        (0, response_1.sendError)(res, 'Authentication required', 401);
        return;
    }
    if (!req.user.role.startsWith('worker_')) {
        (0, response_1.sendError)(res, 'Only field personnel can access worker dispatch actions.', 403);
        return;
    }
    if (req.user.verificationStatus !== 'verified') {
        (0, response_1.sendError)(res, 'Worker Accreditation Pending: Your credentials have not been approved by a department administrator yet.', 403);
        return;
    }
    next();
}
