import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useCity } from '@/context/CityContext';
import { reportService } from '@/services/reportService';
import { newsService } from '@/services/newsService';
import { CivicReport } from '@/types/report';
import { NewsItem } from '@/types/news';
import { StatCard } from '@/components/cards/StatCard';
import { ProblemCard } from '@/components/cards/ProblemCard';
import { NewsCard } from '@/components/cards/NewsCard';
import { Button } from '@/components/common/Button';
import { LoadingState } from '@/components/common/LoadingState';
import {
  PlusCircle,
  FileText,
  ThumbsUp,
  CheckCircle,
  Clock,
  MapPin,
  TrendingUp,
  Building,
  Bell,
  Sparkles,
  ArrowRight,
  Shield,
  Layers,
  Lightbulb,
} from 'lucide-react';

export const CitizenDashboard: React.FC = () => {
  const { user } = useAuth();
  const { currentCity, selectedLocality, setCityModalOpen } = useCity();

  const [myReports, setMyReports] = useState<CivicReport[]>([]);
  const [upvotedReports, setUpvotedReports] = useState<CivicReport[]>([]);
  const [nearbyReports, setNearbyReports] = useState<CivicReport[]>([]);
  const [cityNews, setCityNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      reportService.getReports({ onlyMyReports: true }),
      reportService.getReports({ onlyUpvoted: true }),
      reportService.getReports({ city: currentCity.id, sortBy: 'newest' }),
      newsService.getCityNews({ city: currentCity.id, onlyEmergency: false }),
    ]).then(([myRes, upRes, nearRes, newsRes]) => {
      setMyReports(myRes.data);
      setUpvotedReports(upRes.data);
      setNearbyReports(nearRes.data.slice(0, 3));
      setCityNews(newsRes.data.slice(0, 2));
      setLoading(false);
    });
  }, [currentCity]);

  if (loading) return <LoadingState message="Loading your citizen dashboard..." />;

  const submittedCount = myReports.filter((r) => r.status === 'submitted' || r.status === 'under_review').length;
  const inProgressCount = myReports.filter((r) => r.status === 'in_progress' || r.status === 'assigned' || r.status === 'verified').length;
  const resolvedCount = myReports.filter((r) => r.status === 'resolved').length;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8 w-full min-w-0">
      {/* Welcome Banner */}
      <div className="p-5 sm:p-7 lg:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-civic-900 via-civic-800 to-slate-900 text-white flex flex-col xl:flex-row xl:items-center justify-between gap-6 shadow-xl w-full min-w-0 overflow-hidden">
        <div className="space-y-2 flex-1 min-w-0">
          <div className="flex items-center flex-wrap gap-2 min-w-0">
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-civic-700/80 text-civic-200 border border-civic-600 shrink-0">
              Citizen Portal
            </span>
            <span className="text-xs text-slate-300 break-words min-w-0">
              Active Region: <strong className="text-white">{currentCity.name}</strong>
              {selectedLocality && ` (${selectedLocality.name})`}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight break-words">
            Namaste, {user?.name || 'Citizen'}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed break-words">
            Track your submitted neighborhood issues, monitor field team dispatch, and review resolution progress in real time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full xl:w-auto">
          <Link to="/report/new" className="w-full sm:w-auto flex-1 sm:flex-initial">
            <Button size="md" className="w-full sm:w-auto sm:h-11 sm:px-5 bg-white text-slate-900 hover:bg-slate-100 shadow-md font-bold text-xs sm:text-sm" leftIcon={<PlusCircle className="w-4 h-4 text-civic-700 shrink-0" />}>
              Report a Problem
            </Button>
          </Link>
          <Link to="/ideas/new" className="w-full sm:w-auto flex-1 sm:flex-initial">
            <Button size="md" className="w-full sm:w-auto sm:h-11 sm:px-5 bg-amber-500 hover:bg-amber-600 text-white shadow-md font-bold text-xs sm:text-sm" leftIcon={<Lightbulb className="w-4 h-4 text-amber-100 shrink-0" />}>
              Suggest Improvement
            </Button>
          </Link>
          <Button
            size="md"
            variant="outline"
            className="w-full sm:w-auto sm:h-11 sm:px-4 border-white/20 text-white hover:bg-white/10 text-xs sm:text-sm"
            leftIcon={<MapPin className="w-4 h-4 text-civic-400 shrink-0" />}
            onClick={() => setCityModalOpen(true)}
          >
            Switch City
          </Button>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full min-w-0">
        <StatCard
          label="Complaints Awaiting Triage"
          value={submittedCount}
          subtext="Under municipal review"
          icon={<Clock className="w-5 h-5 text-blue-600" />}
        />
        <StatCard
          label="Field Work In Progress"
          value={inProgressCount}
          subtext="Crew dispatched on site"
          icon={<Building className="w-5 h-5 text-amber-600" />}
        />
        <StatCard
          label="Resolved & Verified"
          value={resolvedCount}
          subtext="With photographic proof"
          icon={<CheckCircle className="w-5 h-5 text-emerald-600" />}
        />
      </div>

      {/* Main Grid: My Reports (Left) & City Advisories + Upvoted (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full min-w-0">
        {/* Left Column: My Reports & Nearby */}
        <div className="lg:col-span-8 space-y-8 w-full min-w-0">
          {/* My Recent Reports */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-civic-600" />
                  <span>My Active Grievance Reports</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Live updates on problems you have filed in {currentCity.name}.
                </p>
              </div>

              <Link to="/my-reports" className="text-xs font-semibold text-civic-600 hover:underline flex items-center gap-1">
                <span>View All ({myReports.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {myReports.length === 0 ? (
              <div className="p-8 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 text-center bg-white dark:bg-slate-900 space-y-3">
                <FileText className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-xs text-slate-500">You haven't filed any problem reports yet.</p>
                <Link to="/report/new">
                  <Button size="sm" variant="primary">Report Your First Issue</Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myReports.slice(0, 4).map((rep) => (
                  <ProblemCard key={rep.id} report={rep} compact={true} />
                ))}
              </div>
            )}
          </div>

          {/* Nearby Problems in Locality */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-teal-600" />
                  <span>Nearby Problems in {currentCity.name}</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Upvote existing neighborhood issues to prioritize civic repair funds.
                </p>
              </div>

              <Link to="/explore" className="text-xs font-semibold text-civic-600 hover:underline flex items-center gap-1">
                <span>Explore Map</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {nearbyReports.map((rep) => (
                <ProblemCard key={rep.id} report={rep} compact={true} />
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Reports I Upvoted & City News */}
        <div className="lg:col-span-4 space-y-6 w-full min-w-0">
          {/* Reports I Upvoted Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <ThumbsUp className="w-4 h-4 text-civic-600" />
                <span>Reports I Upvoted ({upvotedReports.length})</span>
              </h3>
              <Link to="/my-reports?tab=upvoted" className="text-[11px] text-civic-600 hover:underline font-semibold">
                Manage
              </Link>
            </div>

            {upvotedReports.length === 0 ? (
              <p className="text-xs text-slate-400 py-3 text-center">
                You haven't upvoted any reports yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {upvotedReports.slice(0, 3).map((rep) => (
                  <Link
                    key={rep.id}
                    to={`/reports/${rep.id}`}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 border border-slate-100 dark:border-slate-700 block transition-colors text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] text-slate-400">#{rep.ticketNumber}</span>
                      <span className="text-[10px] text-civic-600 font-semibold">{rep.upvotesCount} upvotes</span>
                    </div>
                    <div className="font-bold text-slate-800 dark:text-slate-200 line-clamp-1">{rep.title}</div>
                    <div className="text-[10px] text-slate-400">{rep.location.locality}</div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* City News & Advisories */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Official Bulletins for {currentCity.name}
              </h3>
              <Link to="/news" className="text-[11px] text-civic-600 hover:underline font-semibold">
                All News
              </Link>
            </div>

            <div className="space-y-3">
              {cityNews.map((n) => (
                <NewsCard key={n.id} news={n} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
