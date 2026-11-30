import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useCity } from '@/context/CityContext';
import { useLanguage } from '@/context/LanguageContext';
import { useNotifications } from '@/context/NotificationContext';
import { LanguageToggle } from '@/components/common/LanguageToggle';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Button } from '@/components/common/Button';
import {
  MapPin,
  Bell,
  PlusCircle,
  Menu,
  X,
  Compass,
  Newspaper,
  BarChart3,
  LayoutDashboard,
  LogOut,
  User,
  ShieldCheck,
  ChevronDown,
  Building,
  Lightbulb,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout, isWorker, isOfficer, isAdmin } = useAuth();
  const { currentCity, selectedLocality, setCityModalOpen } = useCity();
  const { t } = useLanguage();
  const { unreadCount, urgentCount } = useNotifications();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const getDashboardPath = () => {
    if (isAdmin) return '/admin/dashboard';
    if (isOfficer) return '/officer/dashboard';
    if (isWorker) return '/worker/dashboard';
    return '/dashboard';
  };

  const navLinks = [
    { label: t('nav.explore'), path: '/explore', icon: Compass },
    { label: 'Community Ideas', path: '/ideas', icon: Lightbulb },
    { label: t('nav.news'), path: '/news', icon: Newspaper },
    { label: t('nav.analytics'), path: '/analytics', icon: BarChart3 },
    ...(isAuthenticated
      ? [{ label: t('nav.dashboard'), path: getDashboardPath(), icon: LayoutDashboard }]
      : []),
  ];

  const handleLogout = async () => {
    await logout();
    setUserDropdownOpen(false);
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-xs w-full">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2 sm:gap-4 w-full min-w-0">
          {/* Logo & Brand Wordmark */}
          <div className="flex items-center gap-2 sm:gap-4 md:gap-5 min-w-0 shrink">
            <Link to="/" className="flex items-center gap-2 sm:gap-2.5 group shrink-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-civic-700 to-teal-700 text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform shrink-0">
                <svg viewBox="0 0 24 24" width="20" height="20" className="sm:w-[22px] sm:h-[22px]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                  <polyline points="9 22 9 12 15 12 15 22"></polyline>
                </svg>
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-base sm:text-lg md:text-xl tracking-tight text-slate-900 dark:text-white leading-none">
                  Fix My <span className="text-civic-600 dark:text-civic-400">City</span>
                </span>
                <span className="text-[9px] sm:text-[10px] text-slate-500 dark:text-slate-400 font-medium tracking-wide">
                  INDIA CIVIC PORTAL
                </span>
              </div>
            </Link>

            {/* Prominent City Selector */}
            <button
              onClick={() => setCityModalOpen(true)}
              className="hidden md:flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700/80 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors shadow-2xs min-w-0 max-w-[150px] lg:max-w-[210px]"
              title="Click to change your current city or ward"
            >
              <MapPin className="w-3.5 h-3.5 text-civic-600 shrink-0" />
              <div className="text-left leading-tight min-w-0 flex-1">
                <div className="flex items-center gap-1 min-w-0">
                  <span className="font-bold text-slate-900 dark:text-white truncate">{currentCity.name}</span>
                  {currentCity.type && (
                    <span className="text-[9px] px-1 py-0.2 rounded bg-civic-100 text-civic-800 dark:bg-civic-900 dark:text-civic-300 font-medium shrink-0 hidden sm:inline">
                      {currentCity.type}
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 font-normal truncate">
                  {currentCity.district} District{selectedLocality ? ` • ${selectedLocality.name}` : ''}
                </div>
              </div>
              <ChevronDown className="w-3 h-3 text-slate-400 ml-0.5 shrink-0" />
            </button>
          </div>

          {/* Center Navigation Links (Desktop) */}
          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 shrink-0">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-2 xl:px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-civic-50 text-civic-700 dark:bg-civic-950 dark:text-civic-300'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Header Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Quick Report Issue CTA */}
            <Link to="/report/new" className="hidden xl:inline-flex">
              <Button size="sm" variant="primary" leftIcon={<PlusCircle className="w-4 h-4" />}>
                {t('cta.report_problem')}
              </Button>
            </Link>

            {/* Notification Bell */}
            <Link
              to="/notifications"
              className="relative p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className={`absolute top-1.5 right-1.5 w-4 h-4 text-[10px] font-bold text-white rounded-full flex items-center justify-center ${urgentCount > 0 ? 'bg-red-600 animate-pulse' : 'bg-civic-600'}`}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>

            {/* Theme & Language Toggles */}
            <div className="flex items-center gap-1">
              <ThemeToggle />
              <div className="hidden xl:flex">
                <LanguageToggle />
              </div>
            </div>

            {/* User Profile / Auth Button */}
            {isAuthenticated && user ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 p-1 pl-2 rounded-full border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-civic-100 dark:bg-civic-900 text-civic-700 dark:text-civic-300 flex items-center justify-center font-bold text-xs overflow-hidden">
                    {user.avatarUrl ? (
                      <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      user.name.charAt(0)
                    )}
                  </div>
                  <ChevronDown className="w-3 h-3 text-slate-400 mr-1" />
                </button>

                {userDropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setUserDropdownOpen(false)} />
                    <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 z-50 p-2 text-xs">
                      <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                        <p className="font-bold text-slate-900 dark:text-white truncate">{user.name}</p>
                        <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                        <div className="mt-1 flex items-center gap-1.5">
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-civic-100 text-civic-800 dark:bg-civic-950 dark:text-civic-300">
                            {user.roleLabel}
                          </span>
                        </div>
                      </div>

                      <div className="py-1">
                        <Link
                          to={getDashboardPath()}
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                        >
                          <LayoutDashboard className="w-4 h-4 text-slate-400" />
                          <span>My Dashboard</span>
                        </Link>
                        {(isOfficer || isAdmin || user?.designation?.canSupervise || user?.role === 'supervisor' || user?.role === 'officer') && (
                          <Link
                            to="/supervisor/dashboard"
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-amber-700 dark:text-amber-400 font-medium"
                          >
                            <ShieldCheck className="w-4 h-4 text-amber-600" />
                            <span>Supervisor & Escalations</span>
                          </Link>
                        )}
                        {(isAdmin || isOfficer) && (
                          <Link
                            to="/admin/hierarchy"
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-civic-700 dark:text-civic-400 font-medium"
                          >
                            <Building className="w-4 h-4 text-civic-600" />
                            <span>Hierarchy & Teams</span>
                          </Link>
                        )}
                        <Link
                          to="/my-reports"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                        >
                          <ShieldCheck className="w-4 h-4 text-slate-400" />
                          <span>My Filed Reports</span>
                        </Link>
                        <Link
                          to="/profile"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                        >
                          <User className="w-4 h-4 text-slate-400" />
                          <span>Profile & Verification</span>
                        </Link>
                      </div>

                      <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    {t('nav.login')}
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="outline" size="sm">
                    {t('nav.register')}
                  </Button>
                </Link>
              </div>
            )}

            {/* Mobile menu trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 pt-3 pb-6 space-y-3">
          {/* Mobile City Selector */}
          <button
            onClick={() => {
              setCityModalOpen(true);
              setMobileMenuOpen(false);
            }}
            className="w-full flex items-center justify-between p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200"
          >
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-civic-600" />
              <div className="text-left">
                <span className="font-bold text-slate-900 dark:text-white">{currentCity.name}</span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 block font-normal">
                  {currentCity.district} Dist. • {currentCity.type || 'Urban Body'}
                </span>
              </div>
            </div>
            <span className="text-[11px] text-civic-600 dark:text-civic-400 font-semibold">Change</span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <Link
              to="/report/new"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-civic-600 text-white font-semibold text-xs shadow-sm"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Report Issue</span>
            </Link>
            <Link
              to="/ideas/new"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-amber-600 text-white font-semibold text-xs shadow-sm"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span>Suggest Idea</span>
            </Link>
          </div>

          <div className="space-y-1 pt-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Icon className="w-4 h-4 text-slate-400" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </div>
      )}
    </header>
  );
};
