import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/response';

export function errorHandler(
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  console.error('Unhandled Application Error:', err);

  // Multer Error Handling
  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      sendError(res, 'File size exceeds maximum allowed threshold of 15 MB.', 400);
      return;
    }
    sendError(res, `Media upload error: ${err.message}`, 400);
    return;
  }

  // Prisma Duplicate Key Error
  if (err.code === 'P2002') {
    const fields = (err.meta?.target as string[]) || [];
    sendError(res, `Unique constraint violation on field(s): ${fields.join(', ')}`, 409);
    return;
  }

  const statusCode = err.status || err.statusCode || 500;
  const message = err.message || 'Internal server error occurred';

  sendError(res, message, statusCode);
}
