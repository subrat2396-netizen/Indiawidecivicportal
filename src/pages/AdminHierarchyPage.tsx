import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { hierarchyService } from '@/services/hierarchyService';
import { Department, Designation, Team, SlaRule, User } from '@/types/auth';
import { Button } from '@/components/common/Button';
import {
  Building,
  GitBranch,
  Users,
  Shield,
  Clock,
  Plus,
  Edit,
  CheckCircle2,
  XCircle,
  Search,
  Filter,
  Save,
  RefreshCw,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

export const AdminHierarchyPage: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'departments' | 'designations' | 'employees' | 'sla'>('departments');

  // Data states
  const [departments, setDepartments] = useState<Department[]>([]);
  const [designations, setDesignations] = useState<Designation[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);
  const [slaRules, setSlaRules] = useState<SlaRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Filter / Search states
  const [empSearch, setEmpSearch] = useState('');
  const [empDeptFilter, setEmpDeptFilter] = useState('');
  const [empDesignationFilter, setEmpDesignationFilter] = useState('');

  // Modals & form states
  const [deptModalOpen, setDeptModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<Partial<Department> | null>(null);

  const [designationModalOpen, setDesignationModalOpen] = useState(false);
  const [editingDesignation, setEditingDesignation] = useState<Partial<Designation> | null>(null);

  const [employeeModalOpen, setEmployeeModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<{
    id: string;
    name: string;
    departmentId?: string;
    designationId?: string;
    supervisorId?: string | null;
    ward?: string;
    zone?: string;
    roleLabel?: string;
    employeeId?: string;
  } | null>(null);

  const [slaModalOpen, setSlaModalOpen] = useState(false);
  const [editingSla, setEditingSla] = useState<Partial<SlaRule> | null>(null);

  const loadAllData = async () => {
    try {
      setLoading(true);
      const [deptRes, desigRes, empRes, slaRes] = await Promise.all([
        hierarchyService.getDepartments(),
        hierarchyService.getDesignations(),
        hierarchyService.getEmployees(),
        hierarchyService.getSlaRules(),
      ]);
      setDepartments(deptRes.data);
      setDesignations(desigRes.data);
      setEmployees(empRes.data);
      setSlaRules(slaRes.data);
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to load organizational hierarchy' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Department Handlers
  const handleSaveDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDept?.name || !editingDept.code || !editingDept.category) return;
    try {
      setActionLoading(true);
      if (editingDept.id) {
        await hierarchyService.updateDepartment(editingDept.id, editingDept);
      } else {
        await hierarchyService.createDepartment(editingDept);
      }
      setDeptModalOpen(false);
      setEditingDept(null);
      setFeedback({ type: 'success', message: 'Department updated successfully.' });
      await loadAllData();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to save department.' });
    } finally {
      setActionLoading(false);
    }
  };

  // Designation Handlers
  const handleSaveDesignation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDesignation?.title || !editingDesignation.code || !editingDesignation.level) return;
    try {
      setActionLoading(true);
      await hierarchyService.saveDesignation(editingDesignation);
      setDesignationModalOpen(false);
      setEditingDesignation(null);
      setFeedback({ type: 'success', message: 'Designation updated successfully.' });
      await loadAllData();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to save designation.' });
    } finally {
      setActionLoading(false);
    }
  };

  // Employee Assignment Handlers
  const handleSaveEmployeeAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmployee) return;
    try {
      setActionLoading(true);
      await hierarchyService.updateEmployeeAssignment(editingEmployee.id, {
        departmentId: editingEmployee.departmentId,
        designationId: editingEmployee.designationId,
        supervisorId: editingEmployee.supervisorId || null,
        ward: editingEmployee.ward,
        zone: editingEmployee.zone,
        roleLabel: editingEmployee.roleLabel,
        employeeId: editingEmployee.employeeId,
      });
      setEmployeeModalOpen(false);
      setEditingEmployee(null);
      setFeedback({ type: 'success', message: 'Employee role and supervisor updated.' });
      await loadAllData();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to update employee.' });
    } finally {
      setActionLoading(false);
    }
  };

  // SLA Rule Handlers
  const handleSaveSlaRule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSla?.category || !editingSla.severity || !editingSla.resolutionHours) return;
    try {
      setActionLoading(true);
      await hierarchyService.saveSlaRule(editingSla);
      setSlaModalOpen(false);
      setEditingSla(null);
      setFeedback({ type: 'success', message: 'SLA rule configured successfully.' });
      await loadAllData();
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Failed to save SLA rule.' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleEmployeeStatus = async (employee: User) => {
    const nextStatus = employee.accountStatus === 'active' ? 'deactivated' : 'active';
    if (!confirm(`Are you sure you want to mark ${employee.name} as ${nextStatus}?`)) return;
    try {
      await hierarchyService.updateEmployeeStatus(employee.id, nextStatus);
      await loadAllData();
      setFeedback({ type: 'success', message: `Employee set to ${nextStatus}` });
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Status update failed.' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-civic-600 animate-spin" />
          <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
            Loading Hierarchy & Administration Architecture...
          </p>
        </div>
      </div>
    );
  }

  const filteredEmployees = employees.filter((emp) => {
    if (empDeptFilter && emp.departmentId !== empDeptFilter) return false;
    if (empDesignationFilter && emp.designationId !== empDesignationFilter) return false;
    if (empSearch) {
      const q = empSearch.toLowerCase();
      return (
        emp.name.toLowerCase().includes(q) ||
        emp.email.toLowerCase().includes(q) ||
        (emp.employeeId && emp.employeeId.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Header Card */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-civic-100 text-civic-800 dark:bg-civic-950 dark:text-civic-300">
                  Municipal Administration
                </span>
                <span className="text-xs text-slate-500 font-medium">Organizational Hierarchy & SLA Architecture</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Worker Hierarchy & Escalation Manager
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                Configure civic departments, multi-level worker designations, reporting chains of command, and automated escalation SLA rules.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={loadAllData} leftIcon={<RefreshCw className="w-4 h-4" />}>
                Refresh
              </Button>
            </div>
          </div>

          {/* Alert / Feedback message */}
          {feedback && (
            <div
              className={`mt-4 p-3 rounded-xl text-xs flex items-center justify-between border ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'bg-red-50 text-red-800 border-red-200 dark:bg-red-950 dark:text-red-300'
              }`}
            >
              <div className="flex items-center gap-2">
                {feedback.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                <span>{feedback.message}</span>
              </div>
              <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-slate-600 font-bold">
                ×
              </button>
            </div>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 space-x-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab('departments')}
            className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'departments'
                ? 'border-civic-600 text-civic-600 dark:text-civic-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Building className="w-4 h-4" />
            <span>Civic Departments ({departments.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('designations')}
            className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'designations'
                ? 'border-civic-600 text-civic-600 dark:text-civic-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <GitBranch className="w-4 h-4" />
            <span>Designations & Chain of Command ({designations.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('employees')}
            className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'employees'
                ? 'border-civic-600 text-civic-600 dark:text-civic-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Staff & Worker Directory ({employees.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('sla')}
            className={`pb-3 text-sm font-bold flex items-center gap-2 border-b-2 whitespace-nowrap transition-colors ${
              activeTab === 'sla'
                ? 'border-civic-600 text-civic-600 dark:text-civic-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>SLA & Escalation Thresholds ({slaRules.length})</span>
          </button>
        </div>

        {/* TAB 1: Departments Management */}
        {activeTab === 'departments' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Civic Departments Directory
                </h3>
                <p className="text-xs text-slate-500">
                  Manage municipal departments responsible for problem domains and work orders.
                </p>
              </div>
              <Button
                size="sm"
                variant="primary"
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={() => {
                  setEditingDept({ isActive: true, helpline: '1800-425-0000' });
                  setDeptModalOpen(true);
                }}
              >
                Add Department
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {departments.map((dept) => (
                <div
                  key={dept.id}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-mono">
                          {dept.code}
                        </span>
                        <h4 className="font-bold text-base text-slate-900 dark:text-white mt-1">
                          {dept.name}
                        </h4>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          dept.isActive
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {dept.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                      {dept.description || 'Civic infrastructure service maintenance division.'}
                    </p>

                    <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1 pt-1">
                      <div>Helpline: <strong>{dept.helpline}</strong></div>
                      <div>Email: <strong className="truncate">{dept.contactEmail}</strong></div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                    <div>
                      <strong>{dept._count?.users || 0}</strong> staff • <strong>{dept._count?.problems || 0}</strong> tickets
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      leftIcon={<Edit className="w-3.5 h-3.5" />}
                      onClick={() => {
                        setEditingDept(dept);
                        setDeptModalOpen(true);
                      }}
                    >
                      Edit
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: Designations & Hierarchy Chain */}
        {activeTab === 'designations' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Hierarchical Designations & Reporting Ladder
                </h3>
                <p className="text-xs text-slate-500">
                  Define levels (1-8), reporting lines, and supervisory authorization permissions.
                </p>
              </div>
              <Button
                size="sm"
                variant="primary"
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={() => {
                  setEditingDesignation({ level: 1, canSupervise: false, canApproveExtensions: false });
                  setDesignationModalOpen(true);
                }}
              >
                Add Designation
              </Button>
            </div>

            <div className="space-y-3">
              {designations.map((desig) => (
                <div
                  key={desig.id}
                  className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start md:items-center gap-3 flex-1">
                    <div className="w-10 h-10 rounded-xl bg-civic-100 dark:bg-civic-950 text-civic-700 dark:text-civic-300 font-extrabold flex items-center justify-center shrink-0">
                      L{desig.level}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                          {desig.title}
                        </h4>
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                          {desig.code}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Reports to:{' '}
                        <strong>
                          {desig.reportsTo?.title || (desig.level >= 8 ? 'Municipal Authority (Top Ceiling)' : 'Unassigned Line')}
                        </strong>
                      </p>
                    </div>
                  </div>

                  {/* Permissions Badges */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {desig.canSupervise && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300">
                        Can Supervise
                      </span>
                    )}
                    {desig.canApproveExtensions && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        Approve Extensions
                      </span>
                    )}
                    {desig.canReassign && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                        Reassign Tickets
                      </span>
                    )}
                    <span className="text-xs text-slate-400 font-medium ml-2">
                      {desig._count?.users || 0} employees
                    </span>

                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setEditingDesignation(desig);
                        setDesignationModalOpen(true);
                      }}
                    >
                      Edit
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: Staff & Worker Directory */}
        {activeTab === 'employees' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Employee & Field Staff Directory
                </h3>
                <p className="text-xs text-slate-500">
                  Assign designations, department bindings, reporting officers, and service areas.
                </p>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  placeholder="Search staff by name or email..."
                  value={empSearch}
                  onChange={(e) => setEmpSearch(e.target.value)}
                  className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white w-48"
                />

                <select
                  value={empDeptFilter}
                  onChange={(e) => setEmpDeptFilter(e.target.value)}
                  className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  <option value="">All Departments</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-bold text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Employee</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Designation</th>
                    <th className="px-4 py-3">Supervisor</th>
                    <th className="px-4 py-3">Ward / Area</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredEmployees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900 dark:text-white">{emp.name}</div>
                        <div className="text-[11px] text-slate-400">{emp.email} • {emp.phone}</div>
                        {emp.employeeId && (
                          <span className="font-mono text-[10px] text-civic-600 dark:text-civic-400">
                            {emp.employeeId}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {emp.departmentRel?.name || emp.department || 'Unassigned'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {emp.designation ? (
                          <span className="font-bold text-civic-700 dark:text-civic-400">
                            L{emp.designation.level}: {emp.designation.title}
                          </span>
                        ) : (
                          <span className="text-slate-400">{emp.roleLabel}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {emp.supervisor ? (
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {emp.supervisor.name}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">None (Direct)</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                        Ward: {emp.ward || 'Central'}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                            emp.accountStatus === 'active'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                          }`}
                        >
                          {emp.accountStatus || 'active'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setEditingEmployee({
                              id: emp.id,
                              name: emp.name,
                              departmentId: emp.departmentId,
                              designationId: emp.designationId,
                              supervisorId: emp.supervisorId,
                              ward: emp.ward,
                              zone: emp.zone,
                              roleLabel: emp.roleLabel,
                              employeeId: emp.employeeId,
                            });
                            setEmployeeModalOpen(true);
                          }}
                        >
                          Assign
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className={emp.accountStatus === 'active' ? 'text-red-500' : 'text-emerald-500'}
                          onClick={() => handleToggleEmployeeStatus(emp)}
                        >
                          {emp.accountStatus === 'active' ? 'Deactivate' : 'Activate'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: SLA Rules Matrix */}
        {activeTab === 'sla' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  SLA Thresholds & Escalation Rules
                </h3>
                <p className="text-xs text-slate-500">
                  Target resolution windows and escalation step intervals by category and severity.
                </p>
              </div>
              <Button
                size="sm"
                variant="primary"
                leftIcon={<Plus className="w-4 h-4" />}
                onClick={() => {
                  setEditingSla({ category: 'roads', severity: 'medium', resolutionHours: 48, escalationIntervalHours: 16 });
                  setSlaModalOpen(true);
                }}
              >
                Configure Rule
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {slaRules.map((rule) => (
                <div
                  key={rule.id}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {rule.category}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        rule.severity === 'critical'
                          ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                          : rule.severity === 'high'
                          ? 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300'
                          : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      }`}
                    >
                      {rule.severity}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Target Resolution:</span>
                      <strong className="text-slate-900 dark:text-white">{rule.resolutionHours} Hours</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Escalation Interval:</span>
                      <strong className="text-amber-700 dark:text-amber-400">Every {rule.escalationIntervalHours} Hours</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Max Escalation Level:</span>
                      <strong className="text-slate-700 dark:text-slate-300">Level {rule.maxEscalationLevel}</strong>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setEditingSla(rule);
                        setSlaModalOpen(true);
                      }}
                    >
                      Modify
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Department Modal */}
        {deptModalOpen && editingDept && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                {editingDept.id ? 'Edit Department' : 'Create Civic Department'}
              </h3>
              <form onSubmit={handleSaveDepartment} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold mb-1">Department Name</label>
                  <input
                    type="text"
                    required
                    value={editingDept.name || ''}
                    onChange={(e) => setEditingDept({ ...editingDept, name: e.target.value })}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Department Code</label>
                  <input
                    type="text"
                    required
                    disabled={!!editingDept.id}
                    value={editingDept.code || ''}
                    onChange={(e) => setEditingDept({ ...editingDept, code: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Domain Category</label>
                  <input
                    type="text"
                    required
                    value={editingDept.category || ''}
                    onChange={(e) => setEditingDept({ ...editingDept, category: e.target.value })}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Helpline Phone</label>
                  <input
                    type="text"
                    value={editingDept.helpline || ''}
                    onChange={(e) => setEditingDept({ ...editingDept, helpline: e.target.value })}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={editingDept.contactEmail || ''}
                    onChange={(e) => setEditingDept({ ...editingDept, contactEmail: e.target.value })}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="pt-2 flex justify-end gap-2">
                  <Button variant="outline" size="sm" type="button" onClick={() => setDeptModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button variant="primary" size="sm" type="submit" isLoading={actionLoading}>
                    Save Department
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Designation Modal */}
        {designationModalOpen && editingDesignation && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                {editingDesignation.id ? 'Edit Designation' : 'Add Designation'}
              </h3>
              <form onSubmit={handleSaveDesignation} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold mb-1">Title</label>
                  <input
                    type="text"
                    required
                    value={editingDesignation.title || ''}
                    onChange={(e) => setEditingDesignation({ ...editingDesignation, title: e.target.value })}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Code</label>
                  <input
                    type="text"
                    required
                    value={editingDesignation.code || ''}
                    onChange={(e) => setEditingDesignation({ ...editingDesignation, code: e.target.value.toUpperCase().replace(/\s+/g, '_') })}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Level (1: Field Worker to 8: Commissioner)</label>
                  <input
                    type="number"
                    min="1"
                    max="8"
                    required
                    value={editingDesignation.level || 1}
                    onChange={(e) => setEditingDesignation({ ...editingDesignation, level: parseInt(e.target.value) || 1 })}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Reports To Designation</label>
                  <select
                    value={editingDesignation.reportsToDesignationId || ''}
                    onChange={(e) => setEditingDesignation({ ...editingDesignation, reportsToDesignationId: e.target.value || null })}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="">-- Direct / Top Authority --</option>
                    {designations.map((d) => (
                      <option key={d.id} value={d.id}>
                        L{d.level}: {d.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5 pt-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={editingDesignation.canSupervise || false}
                      onChange={(e) => setEditingDesignation({ ...editingDesignation, canSupervise: e.target.checked })}
                    />
                    <span>Can Supervise Subordinates</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={editingDesignation.canApproveExtensions || false}
                      onChange={(e) => setEditingDesignation({ ...editingDesignation, canApproveExtensions: e.target.checked })}
                    />
                    <span>Can Approve SLA Extension Requests</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={editingDesignation.canReassign || false}
                      onChange={(e) => setEditingDesignation({ ...editingDesignation, canReassign: e.target.checked })}
                    />
                    <span>Can Reassign Work Orders</span>
                  </label>
                </div>
                <div className="pt-2 flex justify-end gap-2">
                  <Button variant="outline" size="sm" type="button" onClick={() => setDesignationModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button variant="primary" size="sm" type="submit" isLoading={actionLoading}>
                    Save Designation
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Employee Assignment Modal */}
        {employeeModalOpen && editingEmployee && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                Assign Staff Member: {editingEmployee.name}
              </h3>
              <form onSubmit={handleSaveEmployeeAssignment} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold mb-1">Employee ID</label>
                  <input
                    type="text"
                    value={editingEmployee.employeeId || ''}
                    onChange={(e) => setEditingEmployee({ ...editingEmployee, employeeId: e.target.value })}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Department</label>
                  <select
                    value={editingEmployee.departmentId || ''}
                    onChange={(e) => setEditingEmployee({ ...editingEmployee, departmentId: e.target.value })}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="">-- Choose Department --</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Designation</label>
                  <select
                    value={editingEmployee.designationId || ''}
                    onChange={(e) => setEditingEmployee({ ...editingEmployee, designationId: e.target.value })}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="">-- Choose Designation --</option>
                    {designations.map((d) => (
                      <option key={d.id} value={d.id}>
                        L{d.level}: {d.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Reporting Supervisor</label>
                  <select
                    value={editingEmployee.supervisorId || ''}
                    onChange={(e) => setEditingEmployee({ ...editingEmployee, supervisorId: e.target.value || null })}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="">-- None (Self / Independent) --</option>
                    {employees
                      .filter((e) => e.id !== editingEmployee.id)
                      .map((sup) => (
                        <option key={sup.id} value={sup.id}>
                          {sup.name} ({sup.designation?.title || sup.roleLabel})
                        </option>
                      ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold mb-1">Ward Number</label>
                    <input
                      type="text"
                      placeholder="e.g. 102"
                      value={editingEmployee.ward || ''}
                      onChange={(e) => setEditingEmployee({ ...editingEmployee, ward: e.target.value })}
                      className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Zone</label>
                    <input
                      type="text"
                      placeholder="e.g. East Zone"
                      value={editingEmployee.zone || ''}
                      onChange={(e) => setEditingEmployee({ ...editingEmployee, zone: e.target.value })}
                      className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
                <div className="pt-2 flex justify-end gap-2">
                  <Button variant="outline" size="sm" type="button" onClick={() => setEmployeeModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button variant="primary" size="sm" type="submit" isLoading={actionLoading}>
                    Confirm Assignment
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* SLA Rule Modal */}
        {slaModalOpen && editingSla && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <h3 className="font-bold text-lg text-slate-900 dark:text-white">
                Configure SLA Target Threshold
              </h3>
              <form onSubmit={handleSaveSlaRule} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold mb-1">Category</label>
                  <input
                    type="text"
                    required
                    value={editingSla.category || ''}
                    onChange={(e) => setEditingSla({ ...editingSla, category: e.target.value })}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Severity</label>
                  <select
                    value={editingSla.severity || 'medium'}
                    onChange={(e) => setEditingSla({ ...editingSla, severity: e.target.value })}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="critical">Critical (Life Safety Hazard)</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Total Resolution Target (Hours)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={editingSla.resolutionHours || 48}
                    onChange={(e) => setEditingSla({ ...editingSla, resolutionHours: parseInt(e.target.value) || 1 })}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Escalation Interval (Hours)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={editingSla.escalationIntervalHours || 16}
                    onChange={(e) => setEditingSla({ ...editingSla, escalationIntervalHours: parseInt(e.target.value) || 1 })}
                    className="w-full p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div className="pt-2 flex justify-end gap-2">
                  <Button variant="outline" size="sm" type="button" onClick={() => setSlaModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button variant="primary" size="sm" type="submit" isLoading={actionLoading}>
                    Save SLA Rule
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
