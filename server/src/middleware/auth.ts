import { Request, Response, NextFunction } from 'express';
import { verifyToken, TokenPayload } from '../utils/jwt';
import { prisma } from '../config/prisma';
import { sendError } from '../utils/response';

// Extend Express Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        name: string;
        role: string;
        roleLabel: string;
        verificationStatus: string;
        cityId: string;
        departmentId?: string | null;
      };
    }
  }
}

export async function authenticateToken(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    sendError(res, 'Authentication token required. Please sign in.', 401);
    return;
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token);

  if (!decoded) {
    sendError(res, 'Invalid or expired session token. Please sign in again.', 401);
    return;
  }

  const user = await prisma.user.findUnique({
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
    sendError(res, 'User account no longer exists.', 401);
    return;
  }

  req.user = user;
  next();
}

export async function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);
    if (decoded) {
      const user = await prisma.user.findUnique({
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
      if (user) req.user = user;
    }
  }
  next();
}

/**
 * Enforces role-based permissions at the backend API level.
 */
export function requireRole(...allowedRoles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendError(res, 'Authentication required', 401);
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
      if (role === 'worker') return userRole === 'worker' || userRole.startsWith('worker_');
      if (role === 'admin') return userRole === 'dept_admin' || userRole === 'super_admin';
      if (role === 'officer') return userRole === 'officer' || userRole === 'dept_admin' || userRole === 'super_admin';
      return userRole === role;
    });

    if (!hasRole) {
      sendError(
        res,
        `Access denied. Role '${req.user.roleLabel}' is not authorized for this action.`,
        403
      );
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
export function requireVerifiedWorker(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    sendError(res, 'Authentication required', 401);
    return;
  }

  if (!req.user.role.startsWith('worker_') && req.user.role !== 'worker') {
    sendError(res, 'Only field personnel can access worker dispatch actions.', 403);
    return;
  }

  if (req.user.verificationStatus !== 'verified') {
    sendError(
      res,
      'Worker Accreditation Pending: Your credentials have not been approved by a department administrator yet.',
      403
    );
    return;
  }

  next();
}
