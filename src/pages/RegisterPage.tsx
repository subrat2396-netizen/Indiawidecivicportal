import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useCity } from '@/context/CityContext';
import { ROLE_OPTIONS } from '@/data/mock/users';
import { UserRole, RegisterFormData } from '@/types/auth';
import { authService } from '@/services/authService';
import { cityService } from '@/services/cityService';
import { DistrictData, StateData } from '@/types/city';
import { Button } from '@/components/common/Button';
import {
  User,
  Shield,
  CheckCircle2,
  Clock,
  ArrowRight,
  ArrowLeft,
  Upload,
  AlertCircle,
  Lock,
  Mail,
  Phone,
  Building,
  KeyRound,
  FileCheck,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export const RegisterPage: React.FC = () => {
  const { register } = useAuth();
  const { currentCity, allCities } = useCity();
  const navigate = useNavigate();

  // Wizard Steps: 1: Role Selection -> 2: Form Details -> 3: OTP Verification -> 4: Success / Pending Screen
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedRole, setSelectedRole] = useState<UserRole>('citizen');
  const [roleCategoryFilter, setRoleCategoryFilter] = useState<'all' | 'citizen' | 'worker' | 'officer' | 'admin'>('all');

  // Form State
  const [formData, setFormData] = useState<RegisterFormData>({
    role: 'citizen',
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    state: currentCity.state,
    district: currentCity.district,
    city: currentCity.name,
    locality: currentCity.localities[0]?.name || '',
    ward: currentCity.localities[0]?.wards[0]?.number || '',
    department: '',
    employeeId: '',
    idProofType: 'Government Issued Photo ID',
    termsAccepted: false,
    otpCode: '',
  });

  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [requiresVerification, setRequiresVerification] = useState(false);

  // Cascading administrative boundaries
  const [states, setStates] = useState<StateData[]>([]);
  const [districts, setDistricts] = useState<DistrictData[]>([]);

  useEffect(() => {
    cityService.getStates().then((res) => {
      if (res.data) setStates(res.data);
    });
  }, []);

  useEffect(() => {
    if (!formData.state) return;
    const stateObj = states.find(
      (s) =>
        s.name.toLowerCase() === formData.state.toLowerCase() ||
        s.id === formData.state.toLowerCase() ||
        s.code.toLowerCase() === formData.state.toLowerCase()
    );
    const stateParam = stateObj ? stateObj.id : formData.state.toLowerCase().replace(/\s+/g, '-');
    cityService.getDistricts(stateParam).then((res) => {
      if (res.data && res.data.length > 0) {
        setDistricts(res.data);
      }
    });
  }, [formData.state, states]);

  // Cities matching selected district
  const districtCities = useMemo(() => {
    const currentDist = districts.find(
      (d) => d.name.toLowerCase() === formData.district?.toLowerCase()
    );
    if (currentDist && currentDist.cities && currentDist.cities.length > 0) {
      return currentDist.cities;
    }
    return allCities.filter(
      (c) => c.district?.toLowerCase() === formData.district?.toLowerCase()
    );
  }, [districts, formData.district, allCities]);

  const selectedRoleOption = ROLE_OPTIONS.find((r) => r.value === selectedRole);

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    const roleOpt = ROLE_OPTIONS.find((r) => r.value === role);
    setFormData((prev) => ({
      ...prev,
      role,
      department: roleOpt?.departmentHint || '',
    }));
    setStep(2);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (!formData.termsAccepted) {
      setError('Please accept the Citizen Terms & Privacy Policy.');
      return;
    }

    setIsLoading(true);
    try {
      // Simulate dispatching SMS OTP
      await authService.sendOtp(formData.phone);
      setOtpSent(true);
      setStep(3);
    } catch (err: any) {
      setError(err?.message || 'Failed to dispatch verification OTP.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOtpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await authService.verifyOtp(formData.phone, otpCode);
      const res = await register({
        ...formData,
        otpCode,
      });
      setRequiresVerification(res.requiresVerification);
      setStep(4);
    } catch (err: any) {
      setError(err?.message || 'Invalid OTP code. Please use demo code 123456.');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredRoles = ROLE_OPTIONS.filter((r) => {
    if (roleCategoryFilter === 'all') return true;
    return r.category === roleCategoryFilter;
  });

  return (
    <div className="min-h-[85vh] py-8 sm:py-12 px-3 sm:px-6 lg:px-8 w-full min-w-0">
      <div className="max-w-3xl mx-auto space-y-6 sm:space-y-8 w-full min-w-0">
        {/* Progress Tracker */}
        <div className="flex items-center justify-between text-xs font-semibold px-2 sm:px-4 w-full min-w-0 overflow-x-auto scrollbar-none pb-1">
          <div className={`flex items-center gap-1.5 shrink-0 ${step >= 1 ? 'text-civic-700 dark:text-civic-300' : 'text-slate-400'}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${step >= 1 ? 'bg-civic-700 text-white' : 'bg-slate-200 text-slate-600'}`}>
              1
            </span>
            <span className="hidden sm:inline">Select Role</span>
          </div>
          <div className="w-8 sm:w-12 h-0.5 bg-slate-200 dark:bg-slate-800 shrink-0" />
          <div className={`flex items-center gap-1.5 shrink-0 ${step >= 2 ? 'text-civic-700 dark:text-civic-300' : 'text-slate-400'}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${step >= 2 ? 'bg-civic-700 text-white' : 'bg-slate-200 text-slate-600'}`}>
              2
            </span>
            <span className="hidden sm:inline">Role Details</span>
          </div>
          <div className="w-8 sm:w-12 h-0.5 bg-slate-200 dark:bg-slate-800 shrink-0" />
          <div className={`flex items-center gap-1.5 shrink-0 ${step >= 3 ? 'text-civic-700 dark:text-civic-300' : 'text-slate-400'}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${step >= 3 ? 'bg-civic-700 text-white' : 'bg-slate-200 text-slate-600'}`}>
              3
            </span>
            <span className="hidden sm:inline">OTP Verification</span>
          </div>
          <div className="w-8 sm:w-12 h-0.5 bg-slate-200 dark:bg-slate-800 shrink-0" />
          <div className={`flex items-center gap-1.5 shrink-0 ${step >= 4 ? 'text-civic-700 dark:text-civic-300' : 'text-slate-400'}`}>
            <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${step >= 4 ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
              4
            </span>
            <span className="hidden sm:inline">Verification Status</span>
          </div>
        </div>

        {/* STEP 1: ROLE SELECTION */}
        {step === 1 && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-5 sm:p-8 space-y-6 w-full min-w-0">
            <div className="text-center space-y-2 max-w-xl mx-auto">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                Choose Your Civic Role
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                Fix My City unites residents, licensed field technicians, and municipal officers under one verified platform.
              </p>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs font-semibold pb-2">
              {[
                { id: 'all', label: 'All Roles' },
                { id: 'citizen', label: 'Public Citizens' },
                { id: 'worker', label: 'Field Technicians' },
                { id: 'officer', label: 'Ward Officers' },
                { id: 'admin', label: 'Department Admins' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setRoleCategoryFilter(tab.id as any)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg transition-colors',
                    roleCategoryFilter === tab.id
                      ? 'bg-civic-700 text-white shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Role Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-h-[480px] overflow-y-auto pr-1">
              {filteredRoles.map((roleOpt) => {
                const isSelected = selectedRole === roleOpt.value;
                return (
                  <button
                    key={roleOpt.value}
                    onClick={() => handleRoleSelect(roleOpt.value)}
                    className={cn(
                      'p-4 rounded-2xl border text-left transition-all flex flex-col justify-between group space-y-2',
                      isSelected
                        ? 'border-civic-600 bg-civic-50/60 dark:bg-civic-950/60 shadow-md ring-2 ring-civic-500'
                        : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50/60'
                    )}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-civic-600 dark:group-hover:text-civic-400">
                          {roleOpt.label}
                        </span>
                        {roleOpt.requiresVerification && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-200 dark:border-amber-900">
                            ID Verification
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        {roleOpt.description}
                      </p>
                    </div>

                    {roleOpt.departmentHint && (
                      <div className="text-[10px] text-slate-400 pt-1 font-mono">
                        Dept: {roleOpt.departmentHint}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800 text-xs">
              <span className="text-slate-500">
                Already registered?{' '}
                <Link to="/login" className="text-civic-600 font-bold hover:underline">
                  Sign in
                </Link>
              </span>
              <Button
                variant="primary"
                onClick={() => setStep(2)}
                rightIcon={<ArrowRight className="w-4 h-4" />}
              >
                Proceed to Details
              </Button>
            </div>
          </div>
        )}

        {/* STEP 2: ROLE ADAPTIVE REGISTRATION FORM */}
        {step === 2 && (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-8 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-xs font-bold text-civic-600 uppercase tracking-wider">
                  Role: {selectedRoleOption?.label}
                </span>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                  Complete Profile Registration
                </h2>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setStep(1)} leftIcon={<ArrowLeft className="w-4 h-4" />}>
                Change Role
              </Button>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 text-rose-700 dark:text-rose-300 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs">
              {/* Basic Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Full Legal Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Aarav Sharma"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-civic-500 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    10-Digit Mobile Number (For OTP Verification) *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="9876543210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-civic-500 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder={
                      selectedRole === 'officer' || selectedRole.includes('admin')
                        ? 'official.officer@gov.in'
                        : 'citizen@example.com'
                    }
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-civic-500 text-slate-900 dark:text-white"
                  />
                  {(selectedRole === 'officer' || selectedRole.includes('admin')) && (
                    <span className="text-[10px] text-slate-400 mt-0.5 block">
                      Prefer municipal government domain (.gov.in / state urban portal)
                    </span>
                  )}
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    State / Union Territory *
                  </label>
                  <select
                    required
                    value={formData.state}
                    onChange={(e) => {
                      const newState = e.target.value;
                      setFormData((prev) => ({
                        ...prev,
                        state: newState,
                        district: newState === 'Uttar Pradesh' ? 'Lucknow' : prev.district,
                      }));
                    }}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-civic-500 text-slate-900 dark:text-white"
                  >
                    <option value="Uttar Pradesh">Uttar Pradesh (75 Districts)</option>
                    {states
                      .filter((s) => s.name !== 'Uttar Pradesh')
                      .map((s) => (
                        <option key={s.id} value={s.name}>
                          {s.name}
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              {/* District & City Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    District *
                  </label>
                  <select
                    required
                    value={formData.district}
                    onChange={(e) => {
                      const newDistName = e.target.value;
                      const distObj = districts.find(
                        (d) => d.name.toLowerCase() === newDistName.toLowerCase()
                      );
                      const defaultCity = distObj?.cities?.[0]?.name || newDistName;
                      setFormData((prev) => ({
                        ...prev,
                        district: newDistName,
                        city: defaultCity,
                      }));
                    }}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-civic-500 text-slate-900 dark:text-white"
                  >
                    {districts.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name} {d.division ? `(${d.division})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    City / Town / ULB *
                  </label>
                  <select
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-civic-500 text-slate-900 dark:text-white"
                  >
                    {districtCities.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name} {c.type ? `(${c.type})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Locality & Ward */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Locality / Area
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Hazratganj / Gomti Nagar"
                    value={formData.locality}
                    onChange={(e) => setFormData({ ...formData, locality: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-civic-500 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Ward Number (If Known)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 101"
                    value={formData.ward}
                    onChange={(e) => setFormData({ ...formData, ward: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-civic-500 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Role-Adaptive Fields for Workers, Officers, and Admins */}
              {selectedRole !== 'citizen' && (
                <div className="p-4 rounded-2xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 space-y-4">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-amber-600" />
                    <span className="font-bold text-amber-900 dark:text-amber-200">
                      Municipal Accreditation Details
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Affiliated Department / Board *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Electrical Wing / Solid Waste"
                        value={formData.department}
                        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                        className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-civic-500 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Employee ID / Contractor Trade Badge No. *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. BBMP-ELE-9821"
                        value={formData.employeeId}
                        onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                        className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-civic-500 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  {/* ID Proof Simulation (Demo verification) */}
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Identity & Qualification Proof (Demo Verification Upload) *
                    </label>
                    <div className="border border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-4 text-center bg-white dark:bg-slate-800/80">
                      <FileCheck className="w-6 h-6 text-civic-600 mx-auto mb-1" />
                      <p className="text-xs text-slate-600 dark:text-slate-300 font-medium">
                        Simulated Document Upload (Voter ID / Driving License / Dept ID)
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        Frontend mock mode: No real Aadhaar details are collected or transmitted.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Password *
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Min 6 characters"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-civic-500 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Re-enter password"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-civic-500 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Terms Acceptance */}
              <div className="pt-2">
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.termsAccepted}
                    onChange={(e) => setFormData({ ...formData, termsAccepted: e.target.checked })}
                    className="w-4 h-4 rounded text-civic-600 focus:ring-civic-500 border-slate-300 mt-0.5"
                  />
                  <span className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                    I agree to the <strong>Fix My City Terms of Public Participation</strong> and consent to municipal grievance notifications. I confirm that all submitted details and grievance reports represent genuine public interest issues.
                  </span>
                </label>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                <Button variant="ghost" type="button" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button type="submit" isLoading={isLoading} rightIcon={<ArrowRight className="w-4 h-4" />}>
                  Send Verification OTP
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* STEP 3: OTP VERIFICATION UI */}
        {step === 3 && (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-8 space-y-6 max-w-md mx-auto">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-civic-100 dark:bg-civic-950 text-civic-700 dark:text-civic-300 flex items-center justify-center mx-auto">
                <Phone className="w-6 h-6" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Verify Mobile Number
              </h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                A 6-digit one-time password has been sent to{' '}
                <strong className="text-slate-800 dark:text-slate-200">{formData.phone}</strong>.
              </p>
            </div>

            {/* Demo Hint Banner */}
            <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900 text-blue-900 dark:text-blue-200 text-xs text-center">
              <span>Demo Testing Code: </span>
              <strong className="font-mono text-sm tracking-widest bg-white dark:bg-slate-800 px-2 py-0.5 rounded ml-1 border">
                123456
              </strong>
            </div>

            {error && (
              <div className="p-3 rounded-lg bg-rose-50 text-rose-700 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleOtpVerify} className="space-y-4">
              <div>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="Enter 6-digit OTP"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  className="w-full text-center text-xl font-mono tracking-widest py-3 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-civic-500 text-slate-900 dark:text-white"
                />
              </div>

              <Button type="submit" variant="primary" className="w-full" size="lg" isLoading={isLoading}>
                Verify & Complete Registration
              </Button>
            </form>

            <div className="text-center text-xs text-slate-400">
              Didn't receive code?{' '}
              <button
                type="button"
                onClick={() => authService.sendOtp(formData.phone)}
                className="text-civic-600 font-bold hover:underline"
              >
                Resend OTP
              </button>
            </div>
          </div>
        )}

        {/* STEP 4: VERIFICATION PENDING OR SUCCESS */}
        {step === 4 && (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-8 space-y-6 max-w-lg mx-auto text-center">
            {requiresVerification ? (
              <div className="space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 flex items-center justify-center mx-auto shadow-inner">
                  <Clock className="w-8 h-8 animate-pulse" />
                </div>
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  Verification Pending
                </h2>
                <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-900 text-amber-900 dark:text-amber-200 text-xs text-left space-y-2 leading-relaxed">
                  <p>
                    <strong>Requirement Notice:</strong> Selecting a municipal worker or officer role does not automatically grant privileged administrative dispatch or sign-off capabilities.
                  </p>
                  <p>
                    Your trade credentials (<strong>{formData.idProofType}</strong>) have been routed to the Department Super Admin queue. You may browse public city reports and explore the worker portal in preview mode while awaiting approval.
                  </p>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Link to="/worker/dashboard">
                    <Button variant="primary">
                      Open Worker Preview Dashboard
                    </Button>
                  </Link>
                  <Link to="/profile">
                    <Button variant="outline">
                      View Verification Progress
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 flex items-center justify-center mx-auto shadow-inner">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  Welcome to Fix My City!
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Your citizen account is verified. You can now file public complaints, upvote nearby issues, and receive live resolution updates for <strong>{formData.city}</strong>.
                </p>

                <div className="pt-2">
                  <Link to="/dashboard">
                    <Button variant="primary" size="lg" className="w-full">
                      Go to Citizen Dashboard
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
