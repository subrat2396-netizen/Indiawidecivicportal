import React from 'react';
import { Link } from 'react-router-dom';
import { useCity } from '@/context/CityContext';
import { Shield, Phone, ExternalLink, Heart, Globe, Building } from 'lucide-react';

export const Footer: React.FC = () => {
  const { currentCity } = useCity();

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 text-xs">
      {/* City Specific Municipal Contact Ribbon */}
      <div className="border-b border-slate-800 bg-slate-950/60 py-3 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <Building className="w-4 h-4 text-civic-400 shrink-0" />
            <span className="text-slate-300">
              Active Municipal Authority: <strong className="text-white">{currentCity.municipalCorporation}</strong>
            </span>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <a
              href={`tel:${currentCity.helplinePhone.split('/')[0].trim()}`}
              className="flex items-center gap-1.5 text-civic-400 hover:text-civic-300 transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Civic Helpline: {currentCity.helplinePhone}</span>
            </a>
            <a
              href={currentCity.officialPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:flex items-center gap-1 text-slate-400 hover:text-white transition-colors"
            >
              <span>Portal</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand & Vision */}
          <div className="lg:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-civic-700 text-white flex items-center justify-center font-bold text-sm">
                FMC
              </div>
              <span className="text-base font-extrabold text-white tracking-tight">
                Fix My City
              </span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
              An open, citizen-first civic grievance reporting and infrastructure monitoring platform designed for cities across India. Empowering citizens, ward workers, and municipal officers to build cleaner, safer cities together.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-1">
              <Shield className="w-3.5 h-3.5 text-civic-400" />
              <span>Compliant with Indian Open Urban Data Standards</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
              Platform
            </h4>
            <ul className="space-y-2 text-slate-400">
              <li>
                <Link to="/explore" className="hover:text-white transition-colors">
                  Explore City Issues
                </Link>
              </li>
              <li>
                <Link to="/report/new" className="hover:text-white transition-colors">
                  Report a Problem
                </Link>
              </li>
              <li>
                <Link to="/news" className="hover:text-white transition-colors">
                  City News & Advisories
                </Link>
              </li>
              <li>
                <Link to="/analytics" className="hover:text-white transition-colors">
                  Public Analytics & Heatmap
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white transition-colors">
                  Citizen Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Roles & Dashboards */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
              Role Portals
            </h4>
            <ul className="space-y-2 text-slate-400">
              <li>
                <Link to="/worker/dashboard" className="hover:text-white transition-colors">
                  Field Worker Dashboard
                </Link>
              </li>
              <li>
                <Link to="/officer/dashboard" className="hover:text-white transition-colors">
                  Ward Officer Portal
                </Link>
              </li>
              <li>
                <Link to="/admin/dashboard" className="hover:text-white transition-colors">
                  Department Admin Console
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition-colors">
                  Worker Accreditation
                </Link>
              </li>
              <li>
                <Link to="/settings" className="hover:text-white transition-colors">
                  Notification Settings
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Governance */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
              Transparency & Help
            </h4>
            <ul className="space-y-2 text-slate-400">
              <li>
                <Link to="/settings" className="hover:text-white transition-colors">
                  Privacy Policy & Geo-Masking
                </Link>
              </li>
              <li>
                <Link to="/settings" className="hover:text-white transition-colors">
                  Terms of Public Service
                </Link>
              </li>
              <li>
                <Link to="/settings" className="hover:text-white transition-colors">
                  Accessibility Statement
                </Link>
              </li>
              <li>
                <a href="#how-it-works" className="hover:text-white transition-colors">
                  How Duplicate Triage Works
                </a>
              </li>
              <li>
                <a href="mailto:support@fixmycity.gov.in" className="hover:text-white transition-colors">
                  support@fixmycity.gov.in
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Disclaimer Notice */}
        <div className="mt-8 pt-6 border-t border-slate-800 text-[11px] text-slate-500 flex flex-col md:flex-row items-center justify-between gap-4">
          <p>
            © {new Date().getFullYear()} Fix My City (India). Built for open public participation. Personal citizen addresses are masked to maintain privacy.
          </p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-slate-400">
              <Globe className="w-3.5 h-3.5" /> India-Wide Coverage
            </span>
            <span className="flex items-center gap-1 text-slate-400">
              Made with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for Indian Cities
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
