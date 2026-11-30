import { User, RegisterFormData, UserRole } from '@/types/auth';
import { simulateLatency, wrapResponse, ApiResponse, IS_MOCK_MODE, apiFetch } from './apiClient';

class AuthService {
  private currentUser: User | null = null;

  async getCurrentUser(): Promise<ApiResponse<User | null>> {
    const token = localStorage.getItem('fmc_auth_token');
    if (!token) return wrapResponse(null);

    try {
      const res = await apiFetch<User>('/auth/me');
      this.currentUser = res.data;
      return res;
    } catch (err) {
      localStorage.removeItem('fmc_auth_token');
      localStorage.removeItem('fmc_auth_role');
      this.currentUser = null;
      return wrapResponse(null);
    }
  }

  async login(emailOrPhone: string, password?: string): Promise<ApiResponse<User>> {
    const res = await apiFetch<{ user: User; token: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ emailOrPhone, password: password || '' }),
    });

    this.currentUser = res.data.user;
    localStorage.setItem('fmc_auth_token', res.data.token);
    localStorage.setItem('fmc_auth_role', res.data.user.role);
    return wrapResponse(res.data.user, res.message, false);
  }

  async register(payload: RegisterFormData): Promise<ApiResponse<{ user: User; requiresVerification: boolean }>> {
    const res = await apiFetch<{ user: User; token: string; requiresVerification: boolean }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        password: payload.password,
        role: payload.role,
        state: payload.state,
        district: payload.district,
        city: payload.city,
        locality: payload.locality,
        ward: payload.ward,
        department: payload.department,
        employeeId: payload.employeeId,
        idProofType: payload.idProofType,
        termsAccepted: payload.termsAccepted,
      }),
    });

    this.currentUser = res.data.user;
    localStorage.setItem('fmc_auth_token', res.data.token);
    localStorage.setItem('fmc_auth_role', res.data.user.role);
    return wrapResponse(
      { user: res.data.user, requiresVerification: res.data.requiresVerification },
      res.message,
      false
    );
  }

  async sendOtp(phoneOrEmail: string): Promise<ApiResponse<{ otpSent: boolean; demoCode: string }>> {
    return await apiFetch<{ otpSent: boolean; demoCode: string }>('/auth/otp/send', {
      method: 'POST',
      body: JSON.stringify({ phoneOrEmail }),
    });
  }

  async verifyOtp(phoneOrEmail: string, code: string): Promise<ApiResponse<boolean>> {
    const res = await apiFetch<{ verified: boolean }>('/auth/otp/verify', {
      method: 'POST',
      body: JSON.stringify({ phoneOrEmail, code }),
    });
    return wrapResponse(res.data.verified, 'OTP verified successfully', false);
  }

  async switchDemoRole(_role: UserRole): Promise<ApiResponse<User>> {
    throw new Error('Demo persona switching is disabled in production. Please sign in with your verified municipal account.');
  }

  async logout(): Promise<ApiResponse<boolean>> {
    await simulateLatency(100);
    this.currentUser = null;
    localStorage.removeItem('fmc_auth_role');
    localStorage.removeItem('fmc_auth_token');
    return wrapResponse(true, 'Logged out successfully');
  }
}

export const authService = new AuthService();
