export type UserRole =
  | 'citizen'
  | 'worker'
  | 'worker_electrician'
  | 'worker_sanitation'
  | 'worker_drainage'
  | 'worker_plumbing'
  | 'worker_road'
  | 'worker_other'
  | 'supervisor'
  | 'officer'
  | 'dept_admin'
  | 'super_admin';

export type RoleCategory = 'citizen' | 'worker' | 'officer' | 'admin';

export type VerificationStatus = 'verified' | 'pending' | 'rejected' | 'not_required';

export interface Designation {
  id: string;
  code: string;
  title: string;
  level: number;
  departmentId?: string | null;
  reportsToDesignationId?: string | null;
  reportsTo?: Designation | null;
  canSupervise: boolean;
  canApproveExtensions: boolean;
  canReassign: boolean;
  description?: string;
  isActive: boolean;
  _count?: {
    users?: number;
  };
}

export interface Department {
  id: string;
  name: string;
  code: string;
  category: string;
  helpline?: string;
  contactEmail?: string;
  description?: string;
  isActive: boolean;
  _count?: {
    users?: number;
    teams?: number;
    problems?: number;
    slaRules?: number;
  };
}

export interface Team {
  id: string;
  code: string;
  name: string;
  departmentId: string;
  department?: Department;
  zone?: string;
  ward?: string;
  supervisorId?: string | null;
  supervisor?: { id: string; name: string; phone?: string; email?: string; roleLabel?: string } | null;
  _count?: {
    members?: number;
    problems?: number;
  };
}

export interface SlaRule {
  id: string;
  departmentId?: string | null;
  department?: Department;
  category: string;
  severity: string;
  resolutionHours: number;
  escalationIntervalHours: number;
  maxEscalationLevel: number;
  isActive: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  roleLabel: string;
  department?: string;
  departmentId?: string;
  departmentRel?: Department;
  employeeId?: string;
  designationId?: string;
  designation?: Designation;
  supervisorId?: string;
  supervisor?: { id: string; name: string; email?: string; roleLabel?: string };
  teamId?: string;
  team?: Team;
  zone?: string;
  accountStatus?: 'active' | 'deactivated' | 'suspended';
  currentWorkload?: number;
  workerProfile?: { currentWorkload: number };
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
