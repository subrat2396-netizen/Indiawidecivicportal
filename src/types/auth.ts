export type UserRole =
  | 'citizen'
  | 'worker_electrician'
  | 'worker_sanitation'
  | 'worker_drainage'
  | 'worker_plumbing'
  | 'worker_road'
  | 'worker_other'
  | 'officer'
  | 'dept_admin'
  | 'super_admin';

export type RoleCategory = 'citizen' | 'worker' | 'officer' | 'admin';

export type VerificationStatus = 'verified' | 'pending' | 'rejected' | 'not_required';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  roleLabel: string;
  department?: string;
  employeeId?: string;
  state: string;
  district: string;
  city: string;
  locality?: string;
  ward?: string;
  verificationStatus: VerificationStatus;
  verificationSubmittedAt?: string;
  verifiedAt?: string;
  avatarUrl?: string;
  idProofType?: string;
  idProofMasked?: string; // e.g. "XXXX-XXXX-9842" for demo preview
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  token?: string | null;
}

export interface RegisterFormData {
  role: UserRole;
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  state: string;
  district: string;
  city: string;
  locality?: string;
  ward?: string;
  department?: string;
  employeeId?: string;
  idProofType?: string;
  termsAccepted: boolean;
  otpCode?: string;
}

export interface RoleOption {
  value: UserRole;
  label: string;
  category: RoleCategory;
  description: string;
  departmentHint?: string;
  requiresVerification: boolean;
}
