import { Response } from 'express';

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  timestamp: string;
  isMockData: boolean;
}

export function sendSuccess<T>(res: Response, data: T, message?: string, statusCode: number = 200) {
  const payload: ApiResponse<T> = {
    data,
    success: true,
    message,
    timestamp: new Date().toISOString(),
    isMockData: false, // Live Database Backend response
  };
  return res.status(statusCode).json(payload);
}

export function sendError(res: Response, message: string, statusCode: number = 400, details?: any) {
  return res.status(statusCode).json({
    success: false,
    message,
    details,
    timestamp: new Date().toISOString(),
    isMockData: false,
  });
}
