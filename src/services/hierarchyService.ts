import { apiFetch, ApiResponse } from './apiClient';
import { Department, Designation, Team, SlaRule, User } from '@/types/auth';

class HierarchyService {
  async getDepartments(): Promise<ApiResponse<Department[]>> {
    return apiFetch<Department[]>('/hierarchy/departments');
  }

  async createDepartment(data: Partial<Department>): Promise<ApiResponse<Department>> {
    return apiFetch<Department>('/hierarchy/departments', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateDepartment(id: string, data: Partial<Department>): Promise<ApiResponse<Department>> {
    return apiFetch<Department>(`/hierarchy/departments/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async getDesignations(departmentId?: string): Promise<ApiResponse<Designation[]>> {
    const query = departmentId ? `?departmentId=${encodeURIComponent(departmentId)}` : '';
    return apiFetch<Designation[]>(`/hierarchy/designations${query}`);
  }

  async saveDesignation(data: Partial<Designation>): Promise<ApiResponse<Designation>> {
    return apiFetch<Designation>('/hierarchy/designations', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getTeams(filter?: { departmentId?: string; zone?: string; ward?: string }): Promise<ApiResponse<Team[]>> {
    const params = new URLSearchParams();
    if (filter?.departmentId) params.append('departmentId', filter.departmentId);
    if (filter?.zone) params.append('zone', filter.zone);
    if (filter?.ward) params.append('ward', filter.ward);
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiFetch<Team[]>(`/hierarchy/teams${query}`);
  }

  async createTeam(data: Partial<Team>): Promise<ApiResponse<Team>> {
    return apiFetch<Team>('/hierarchy/teams', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getEmployees(filter?: {
    departmentId?: string;
    role?: string;
    designationId?: string;
    supervisorId?: string;
    status?: string;
    search?: string;
  }): Promise<ApiResponse<User[]>> {
    const params = new URLSearchParams();
    if (filter?.departmentId) params.append('departmentId', filter.departmentId);
    if (filter?.role) params.append('role', filter.role);
    if (filter?.designationId) params.append('designationId', filter.designationId);
    if (filter?.supervisorId) params.append('supervisorId', filter.supervisorId);
    if (filter?.status) params.append('status', filter.status);
    if (filter?.search) params.append('search', filter.search);
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiFetch<User[]>(`/hierarchy/employees${query}`);
  }

  async updateEmployeeAssignment(
    id: string,
    data: {
      departmentId?: string;
      designationId?: string;
      supervisorId?: string | null;
      teamId?: string | null;
      ward?: string;
      zone?: string;
      roleLabel?: string;
      employeeId?: string;
    }
  ): Promise<ApiResponse<User>> {
    return apiFetch<User>(`/hierarchy/employees/${id}/assignment`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  async updateEmployeeStatus(
    id: string,
    accountStatus: 'active' | 'deactivated' | 'suspended',
    reason?: string
  ): Promise<ApiResponse<User>> {
    return apiFetch<User>(`/hierarchy/employees/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ accountStatus, reason }),
    });
  }

  async getSlaRules(departmentId?: string, category?: string): Promise<ApiResponse<SlaRule[]>> {
    const params = new URLSearchParams();
    if (departmentId) params.append('departmentId', departmentId);
    if (category) params.append('category', category);
    const query = params.toString() ? `?${params.toString()}` : '';
    return apiFetch<SlaRule[]>(`/hierarchy/sla-rules${query}`);
  }

  async saveSlaRule(data: Partial<SlaRule>): Promise<ApiResponse<SlaRule>> {
    return apiFetch<SlaRule>('/hierarchy/sla-rules', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
}

export const hierarchyService = new HierarchyService();
