import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCity } from '@/context/CityContext';
import { useLanguage } from '@/context/LanguageContext';
import { reportService } from '@/services/reportService';
import { newsService } from '@/services/newsService';
import { CivicReport, ProblemCategory } from '@/types/report';
import { NewsItem } from '@/types/news';
import { ProblemCard } from '@/components/cards/ProblemCard';
import { NewsCard } from '@/components/cards/NewsCard';
import { Button } from '@/components/common/Button';
import {
  MapPin,
  Search,
  PlusCircle,
  Compass,
  Newspaper,
  CheckCircle2,
  TrendingUp,
  ShieldCheck,
  Users,
  Building,
  ArrowRight,
  Flame,
  AlertTriangle,
  FileCheck,
  Workflow,
  Sparkles,
  Lightbulb,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { currentCity, setCityModalOpen } = useCity();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [trendingReports, setTrendingReports] = useState<CivicReport[]>([]);
  const [cityNews, setCityNews] = useState<NewsItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    // Load trending reports for selected city
    reportService.getReports({ city: currentCity.id, sortBy: 'upvotes' }).then((res) => {
      setTrendingReports(res.data.slice(0, 3));
    });

    // Load news for selected city
    newsService.getCityNews({ city: currentCity.id }).then((res) => {
      setCityNews(res.data.slice(0, 2));
    });
  }, [currentCity]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/explore?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/explore');
    }
  };

  const categories: { id: ProblemCategory; label: string; icon: string; subtitle: string }[] = [
    { id: 'roads', label: 'Roads & Potholes', icon: '🚗', subtitle: 'Potholes, paving' },
    { id: 'streetlights', label: 'Street Lights', icon: '💡', subtitle: 'Outages, poles' },
    { id: 'garbage', label: 'Garbage & Waste', icon: '🗑️', subtitle: 'Dumps, blackspots' },
    { id: 'drainage', label: 'Drainage & Sewage', icon: '🌊', subtitle: 'Clogged drains' },
    { id: 'water_supply', label: 'Water Supply', icon: '💧', subtitle: 'Pipeline leaks' },
    { id: 'sanitation', label: 'Sanitation', icon: '✨', subtitle: 'Public toilets' },
    { id: 'public_infrastructure', label: 'Public Infra', icon: '🏛️', subtitle: 'Parks, buildings' },
    { id: 'other', label: 'Other Civic Issues', icon: '📌', subtitle: 'General civic' },
  ];

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-civic-900 via-civic-950 to-slate-900 text-white pt-16 pb-24 px-4 sm:px-6 lg:px-8 shadow-inner">
        {/* Decorative Grid Background */}
        <div className="absolute inset-0 bg-[radial-gradient(#0c8de7_1px,transparent_1px)] [background-size:24px_24px] opacity-15 pointer-events-none" />

        <div className="relative max-w-5xl mx-auto text-center space-y-8">
          {/* Active City Pill Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold shadow-inner">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-slate-300">Active Civic Corporation:</span>
            <span className="text-white font-bold">{currentCity.name}</span>
            <button
              onClick={() => setCityModalOpen(true)}
              className="text-civic-300 hover:text-white underline text-[11px] ml-1"
            >
              Change City
            </button>
          </div>

          {/* Hero Headline */}
          <div className="space-y-4">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Empowering Citizens.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-300 via-civic-300 to-amber-200">
                Fixing Indian Cities Together.
              </span>
            </h1>
            <p className="max-w-2xl mx-auto text-sm sm:text-lg text-slate-300 leading-relaxed font-normal">
              A transparent, nationwide platform to report public infrastructure issues, track municipal resolution progress, coordinate field teams, and stay informed on official city advisories.
            </p>
          </div>

          {/* Prominent Search Bar */}
          <div className="max-w-2xl mx-auto">
            <form
              onSubmit={handleSearchSubmit}
              className="relative flex items-center bg-white dark:bg-slate-900 rounded-2xl p-2 shadow-2xl border border-white/20"
            >
              <Search className="w-5 h-5 text-slate-400 ml-3 shrink-0" />
              <input
                type="text"
                placeholder={`Search problems, landmarks, or wards in ${currentCity.name}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-2 text-sm text-slate-900 dark:text-white bg-transparent focus:outline-none placeholder:text-slate-400"
              />
              <Button type="submit" size="sm" variant="primary" className="shrink-0">
                Search
              </Button>
            </form>
            <div className="flex items-center justify-center gap-3 text-[11px] text-slate-400 mt-2.5">
              <span>Popular searches:</span>
              <button
                onClick={() => navigate('/explore?category=roads')}
                className="hover:text-white underline"
              >
                Potholes
              </button>
              <span>•</span>
              <button
                onClick={() => navigate('/explore?category=streetlights')}
                className="hover:text-white underline"
              >
                Dark Streetlights
              </button>
              <span>•</span>
              <button
                onClick={() => navigate('/explore?category=garbage')}
                className="hover:text-white underline"
              >
                Waste Dumps
              </button>
            </div>
          </div>

          {/* Main Hero CTA Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link to="/report/new">
              <Button
                size="lg"
                variant="primary"
                className="bg-civic-600 hover:bg-civic-500 text-white shadow-xl"
                leftIcon={<PlusCircle className="w-5 h-5" />}
              >
                {t('cta.report_problem')}
              </Button>
            </Link>
            <Link to="/ideas">
              <Button
                size="lg"
                variant="secondary"
                className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-400/40"
                leftIcon={<Lightbulb className="w-5 h-5 text-amber-300" />}
              >
                Community Ideas & Improvements
              </Button>
            </Link>
            <Link to="/explore">
              <Button
                size="lg"
                variant="secondary"
                className="bg-white/10 hover:bg-white/20 text-white border border-white/20"
                leftIcon={<Compass className="w-5 h-5" />}
              >
                {t('cta.explore_issues')}
              </Button>
            </Link>
            <Link to="/news">
              <Button
                size="lg"
                variant="ghost"
                className="text-slate-300 hover:text-white hover:bg-white/10"
                leftIcon={<Newspaper className="w-5 h-5 text-teal-400" />}
              >
                {t('cta.view_news')}
              </Button>
            </Link>
          </div>

          {/* Municipal Trust Stats Bar */}
          <div className="pt-8 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto text-left">
            <div className="p-3 bg-white/5 rounded-xl border border-white/10">
              <p className="text-xl sm:text-2xl font-black text-white">36 States & UTs</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Nationwide India Coverage</p>
            </div>
            <div className="p-3 bg-white/5 rounded-xl border border-white/10">
              <p className="text-xl sm:text-2xl font-black text-white">780+ Districts</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Official Administrative Hierarchy</p>
            </div>
            <div className="p-3 bg-white/5 rounded-xl border border-white/10">
              <p className="text-xl sm:text-2xl font-black text-white">970+ ULBs</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Nagar Nigams, Councils & Boards</p>
            </div>
            <div className="p-3 bg-white/5 rounded-xl border border-white/10">
              <p className="text-xl sm:text-2xl font-black text-white">100% Masked</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Citizen Privacy Shield</p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Problem Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8 space-y-1">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Quick Grievance Categories
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Select a category to view ward reports or file a targeted complaint in {currentCity.name}.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => navigate(`/explore?category=${cat.id}`)}
              className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-civic-500 dark:hover:border-civic-500 shadow-2xs hover:shadow-civic-hover transition-all text-center flex flex-col items-center justify-between group"
            >
              <span className="text-2xl mb-2 group-hover:scale-110 transition-transform">
                {cat.icon}
              </span>
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight mb-1">
                {cat.label}
              </span>
              <span className="text-[10px] font-semibold text-slate-400">
                {cat.subtitle}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Trending & Nearby Problems Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-500" />
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                Trending in {currentCity.name}
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Top community-upvoted problems requiring urgent municipal field attention.
            </p>
          </div>

          <Link to="/explore">
            <Button variant="outline" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Explore All City Issues
            </Button>
          </Link>
        </div>

        {trendingReports.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {trendingReports.map((rep) => (
              <ProblemCard key={rep.id} report={rep} />
            ))}
          </div>
        ) : (
          <div className="p-8 sm:p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-civic-50 dark:bg-civic-950 text-civic-600 dark:text-civic-400 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6 text-emerald-500" />
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                No active complaints reported in {currentCity.name} yet
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                All public areas are currently running smoothly. Notice a pothole, streetlight outage, or uncollected garbage? Be the first citizen to report it!
              </p>
            </div>
            <Link to="/report">
              <Button size="sm" variant="primary" leftIcon={<PlusCircle className="w-4 h-4" />}>
                Report an Issue in {currentCity.name}
              </Button>
            </Link>
          </div>
        )}
      </section>

      {/* City News & Municipal Advisories Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Newspaper className="w-5 h-5 text-teal-600" />
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                Civic News & Emergency Alerts
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Verified announcements from {currentCity.municipalCorporation}, traffic police, and weather bulletins.
            </p>
          </div>

          <Link to="/news">
            <Button variant="outline" size="sm" rightIcon={<ArrowRight className="w-4 h-4" />}>
              Open News Feed
            </Button>
          </Link>
        </div>

        {cityNews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {cityNews.map((n) => (
              <NewsCard key={n.id} news={n} />
            ))}
          </div>
        ) : (
          <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <Newspaper className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
            <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm">
              No recent advisories for {currentCity.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Official bulletins from {currentCity.municipalCorporation} and local news will appear here once published.
            </p>
          </div>
        )}
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="bg-slate-100/70 dark:bg-slate-900/50 py-16 px-4 sm:px-6 lg:px-8 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold text-civic-600 uppercase tracking-wider">
              Transparent Municipal Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              How Fix My City Works
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Every complaint is logged with geolocated proof, triaged to ward engineers, and resolved with mandatory before-and-after photographic evidence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-base">
                1
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Snap & Geotag
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Take a photo of the pothole, garbage dump, or broken light. Pin the exact location on the interactive map.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 font-bold flex items-center justify-center text-base">
                2
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Duplicate Triage
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Our smart proximity engine checks existing neighborhood complaints to merge civic pressure and avoid work order duplication.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 font-bold flex items-center justify-center text-base">
                3
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Field Crew Mobilization
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Ward officers verify and assign the task to certified electricians, sanitation squads, or road maintenance teams.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-base">
                4
              </div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Proof & Rating
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Field workers upload after-repair photographs. Citizens review the fix, rate work quality, or request reopening if incomplete.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Role Access Callouts */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="p-8 rounded-3xl bg-gradient-to-r from-civic-900 via-teal-900 to-slate-900 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 max-w-xl text-center md:text-left">
            <span className="text-xs font-bold text-teal-300 uppercase tracking-wider">
              Are you a Civic Field Worker or Municipal Officer?
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Join Your Ward Municipal Workforce
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Register with your departmental employee ID or trade license to receive assigned work orders, upload resolution proof, and track your SLA performance.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <Link to="/register">
              <Button size="lg" className="bg-white text-slate-900 hover:bg-slate-100 shadow-md">
                Register as Field Personnel
              </Button>
            </Link>
            <Link to="/login">
              <Button size="lg" variant="ghost" className="text-slate-200 hover:text-white hover:bg-white/10">
                Staff Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
