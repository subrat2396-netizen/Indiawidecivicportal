/**
 * Fix My City - Centralized API Client & Integration Bridge
 *
 * Provides typed HTTP communication with the Express/Prisma backend.
 * Features:
 * - JSON and FormData support
 * - JWT Authorization header injection
 * - Request timeout handling via AbortController
 * - Unified error normalization and 401 session expiration handling
 * - Clean switching between mock mode (if VITE_USE_MOCK_SERVICES=true) and live API
 */

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  timestamp: string;
  isMockData: boolean;
}

export interface ApiError {
  message: string;
  code?: string;
  status?: number;
  details?: Record<string, string[]>;
}

export const IS_MOCK_MODE =
  import.meta.env.VITE_USE_MOCK_SERVICES === 'true';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || '/api/v1';

const DEFAULT_TIMEOUT_MS = 20000; // 20 seconds

/**
 * Simulates network latency for mock calls to provide realistic UI loading states.
 */
export async function simulateLatency(ms: number = 200): Promise<void> {
  if (IS_MOCK_MODE) {
    await new Promise((resolve) => setTimeout(resolve, ms));
  }
}

/**
 * Wraps payload in a standardized ApiResponse envelope.
 */
export function wrapResponse<T>(data: T, message?: string, isMock: boolean = IS_MOCK_MODE): ApiResponse<T> {
  return {
    data,
    success: true,
    message,
    timestamp: new Date().toISOString(),
    isMockData: isMock,
  };
}

export interface RequestOptions extends RequestInit {
  timeoutMs?: number;
}

/**
 * Centralized fetch client for all backend REST endpoints.
 */
export async function apiFetch<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> {
  const token = localStorage.getItem('fmc_auth_token');
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> || {}),
  };

  // Only set application/json if not sending FormData
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (token && !headers['Authorization']) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const url = endpoint.startsWith('http')
    ? endpoint
    : `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const controller = new AbortController();
  const timeoutMs = options.timeoutMs || DEFAULT_TIMEOUT_MS;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const body = await response.json().catch(() => ({}));

    if (!response.ok) {
      if (response.status === 401) {
        // Handle expired / unauthorized session
        const hadToken = !!localStorage.getItem('fmc_auth_token');
        if (hadToken) {
          localStorage.removeItem('fmc_auth_token');
          localStorage.removeItem('fmc_auth_role');
          if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
            window.location.href = '/login?expired=true';
          }
        }
      }

      const errorMsg = body.message || `API Error (${response.status}): ${response.statusText}`;
      const err = new Error(errorMsg) as Error & { status?: number; data?: any };
      err.status = response.status;
      err.data = body;
      throw err;
    }

    return {
      data: body.data !== undefined ? body.data : body,
      success: body.success !== false,
      message: body.message,
      timestamp: body.timestamp || new Date().toISOString(),
      isMockData: false,
    };
  } catch (error: any) {
    clearTimeout(timeoutId);

    if (error.name === 'AbortError') {
      const timeoutErr = new Error(`Request timed out after ${timeoutMs / 1000} seconds. Please check your network.`);
      console.warn(`[FixMyCity API] Timeout on ${endpoint}`);
      throw timeoutErr;
    }

    throw error;
  }
}

/**
 * Uploads a photo or video to the backend via FormData to /media/upload.
 */
export async function uploadMedia(file: File): Promise<string> {
  if (IS_MOCK_MODE) {
    await simulateLatency(400);
    return URL.createObjectURL(file);
  }

  const formData = new FormData();
  formData.append('file', file);

  const res = await apiFetch<{ url: string; filename: string }>('/media/upload', {
    method: 'POST',
    body: formData,
  });

  return res.data.url;
}

export interface LiveCameraUploadParams {
  file: File | Blob;
  filename?: string;
  isLiveCapture: boolean;
  capturedAt?: string;
  capturedLat?: number;
  capturedLng?: number;
  expectedLat?: number;
  expectedLng?: number;
  challengeCode?: string;
  beforeFilename?: string;
}

export interface LiveCameraUploadResult {
  url: string;
  filename: string;
  sha256Hash: string;
  isLiveCapture: boolean;
  capturedAt?: string;
  capturedLat?: number;
  capturedLng?: number;
  verificationStatus: 'verified' | 'needs_review' | 'unverified';
  aiAssessment?: any;
}

/**
 * Uploads live camera capture evidence with cryptographic timestamp, GPS tags,
 * and optional challenge parameters for AI fraud assessment.
 */
export async function uploadLiveCameraMedia(
  params: LiveCameraUploadParams
): Promise<LiveCameraUploadResult> {
  if (IS_MOCK_MODE) {
    await simulateLatency(500);
    const mockHash = 'mock_sha256_' + Math.random().toString(36).substring(2, 10);
    return {
      url: URL.createObjectURL(params.file),
      filename: params.filename || 'live_capture.jpg',
      sha256Hash: mockHash,
      isLiveCapture: params.isLiveCapture,
      capturedAt: params.capturedAt || new Date().toISOString(),
      capturedLat: params.capturedLat,
      capturedLng: params.capturedLng,
      verificationStatus: params.isLiveCapture ? 'verified' : 'unverified',
    };
  }

  const formData = new FormData();
  formData.append(
    'file',
    params.file,
    params.filename || `live_capture_${Date.now()}.jpg`
  );
  formData.append('isLiveCapture', String(params.isLiveCapture));
  if (params.capturedAt) formData.append('capturedAt', params.capturedAt);
  if (params.capturedLat !== undefined) formData.append('capturedLat', String(params.capturedLat));
  if (params.capturedLng !== undefined) formData.append('capturedLng', String(params.capturedLng));
  if (params.expectedLat !== undefined) formData.append('expectedLat', String(params.expectedLat));
  if (params.expectedLng !== undefined) formData.append('expectedLng', String(params.expectedLng));
  if (params.challengeCode) formData.append('challengeCode', params.challengeCode);
  if (params.beforeFilename) formData.append('beforeFilename', params.beforeFilename);

  const res = await apiFetch<LiveCameraUploadResult>('/media/upload-live', {
    method: 'POST',
    body: formData,
  });

  return res.data;
}
