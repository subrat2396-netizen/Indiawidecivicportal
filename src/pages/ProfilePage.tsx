import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { useCity } from '@/context/CityContext';
import { Button } from '@/components/common/Button';
import {
  User,
  Shield,
  MapPin,
  Mail,
  Phone,
  CheckCircle2,
  Clock,
  Building,
  FileText,
  KeyRound,
  ShieldAlert,
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user, isPendingVerification } = useAuth();
  const { currentCity, selectedLocality, selectedWard, setCityModalOpen } = useCity();

  if (!user) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4">
        <p className="text-xs text-slate-500">Please sign in to view your profile.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Profile Header */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <div className="w-24 h-24 rounded-3xl bg-civic-100 dark:bg-civic-950 text-civic-700 dark:text-civic-300 flex items-center justify-center font-bold text-3xl overflow-hidden shrink-0 shadow-inner">
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
          ) : (
            user.name.charAt(0)
          )}
        </div>

        <div className="space-y-2 text-center sm:text-left flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {user.name}
            </h1>
            <span className="text-xs px-2.5 py-0.5 rounded-full font-bold bg-civic-100 text-civic-800 dark:bg-civic-950 dark:text-civic-300 border border-civic-200 w-fit mx-auto sm:mx-0">
              {user.roleLabel}
            </span>
          </div>

          <p className="text-xs text-slate-500">
            Registered Municipal Region: <strong>{user.city}</strong> • Ward: <strong>{user.ward || 'General'}</strong>
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-slate-600 dark:text-slate-300">
            <span className="flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              {user.email}
            </span>
            <span className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              {user.phone}
            </span>
          </div>
        </div>
      </div>

      {/* Verification Status Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-civic-600" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Municipal Accreditation & Identity Verification
            </h2>
          </div>

          <span
            className={`text-xs px-3 py-1 rounded-full font-bold flex items-center gap-1.5 border ${
              isPendingVerification
                ? 'bg-amber-50 text-amber-800 border-amber-300'
                : 'bg-emerald-50 text-emerald-800 border-emerald-300'
            }`}
          >
            {isPendingVerification ? (
              <>
                <Clock className="w-3.5 h-3.5" /> Pending Super Admin Review
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" /> Verified Civic Account
              </>
            )}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">Document Type</span>
            <p className="font-bold text-slate-800 dark:text-slate-200">
              {user.idProofType || 'Government ID (Demo Upload)'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">Masked ID Number</span>
            <p className="font-mono font-bold text-slate-800 dark:text-slate-200">
              {user.idProofMasked || 'DOC-***992'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400">Affiliated Department</span>
            <p className="font-bold text-slate-800 dark:text-slate-200 truncate">
              {user.department || 'Public Resident Services'}
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 text-xs text-slate-500 leading-relaxed">
          <ShieldAlert className="w-4 h-4 text-civic-600 inline mr-1 -mt-0.5" />
          <strong>Privacy Notice:</strong> Government IDs and personal phone numbers are encrypted client-side. The public explore map only reflects grievance sites, never citizen home addresses.
        </div>
      </div>

      {/* Primary Civic Region Card */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <MapPin className="w-4 h-4 text-civic-600" />
            <span>Assigned Civic Corporation: {currentCity.name}</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Authority: {currentCity.municipalCorporation} • Helpline: {currentCity.helplinePhone}
          </p>
        </div>

        <Button size="sm" variant="outline" onClick={() => setCityModalOpen(true)}>
          Change Region / Ward
        </Button>
      </div>
    </div>
  );
};
