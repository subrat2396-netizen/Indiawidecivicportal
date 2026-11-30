import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useCity } from '@/context/CityContext';
import { reportService } from '@/services/reportService';
import { analyticsService } from '@/services/analyticsService';
import { aiService, SmartSearchResult } from '@/services/aiService';
import { CivicReport, ProblemCategory, ReportStatus, ReportSeverity } from '@/types/report';
import { HotspotPoint } from '@/types/analytics';
import { CityMap } from '@/components/map/CityMap';
import { ProblemCard } from '@/components/cards/ProblemCard';
import { Button } from '@/components/common/Button';
import { LoadingState } from '@/components/common/LoadingState';
import { EmptyState } from '@/components/common/EmptyState';
import {
  MapPin,
  Search,
  Filter,
  Map as MapIcon,
  List as ListIcon,
  Flame,
  ArrowUpDown,
  RotateCcw,
  SlidersHorizontal,
  ChevronDown,
  Sparkles,
  X,
  Bot,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export const ExplorePage: React.FC = () => {
  const { currentCity } = useCity();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // View Mode: 'split' (desktop map + list) | 'map' | 'list'
  const [viewMode, setViewMode] = useState<'split' | 'map' | 'list'>('split');
  const [showHeatmap, setShowHeatmap] = useState(false);

  // Filters State
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState<ProblemCategory | 'all'>(
    (searchParams.get('category') as any) || 'all'
  );
  const [selectedStatus, setSelectedStatus] = useState<ReportStatus | 'all'>('all');
  const [selectedSeverity, setSelectedSeverity] = useState<ReportSeverity | 'all'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'upvotes' | 'severity' | 'pending'>('newest');
  const [localityFilter, setLocalityFilter] = useState('');

  // Data State
  const [reports, setReports] = useState<CivicReport[]>([]);
  const [hotspots, setHotspots] = useState<HotspotPoint[]>([]);
  const [selectedReport, setSelectedReport] = useState<CivicReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // AI Smart Search State
  const [smartSearchResult, setSmartSearchResult] = useState<SmartSearchResult | null>(null);
  const [isSmartSearching, setIsSmartSearching] = useState(false);

  const handleSmartSearch = async (queryText?: string) => {
    const q = (queryText || searchQuery).trim();
    if (!q) return;

    setIsSmartSearching(true);
    try {
      const res = await aiService.smartSearch({
        query: q,
        cityId: currentCity.id,
      });

      if (res.data) {
        setSmartSearchResult(res.data);
        if (res.data.results && res.data.results.length > 0) {
          const mappedReports: CivicReport[] = res.data.results.map((r: any) => ({
            id: r.id,
            ticketNumber: r.ticketNumber,
            title: r.title,
            description: r.description,
            category: r.category as ProblemCategory,
            severity: r.severity as ReportSeverity,
            status: r.status as ReportStatus,
            location: {
              lat: r.lat,
              lng: r.lng,
              address: r.address || '',
              locality: r.locality || '',
              ward: r.ward || '',
              city: r.city?.name || currentCity.name,
              state: r.city?.state || currentCity.state,
            },
            mediaUrls: (r.media || []).map((m: any) => m.url),
            mediaItems: (r.media || []).map((m: any) => ({
              id: m.id,
              url: m.url,
              mediaType: m.mediaType || 'image',
              isLiveCapture: m.isLiveCapture,
              verificationStatus: m.verificationStatus,
            })),
            approxPeopleAffected: r.approxPeopleAffected || 50,
            reporterId: r.reportedById || 'citizen',
            reporterNameMasked: r.reporterNameMasked || 'Verified Citizen',
            isReporterAnonymous: false,
            timeline: (r.statusHistory || []).map((sh: any) => ({
              id: sh.id,
              status: sh.status,
              title: sh.status,
              description: sh.notes || '',
              timestamp: sh.timestamp ? new Date(sh.timestamp).toISOString() : new Date().toISOString(),
              actorRole: sh.actorRole || 'System',
              actorName: sh.actorName || 'Municipal Redressal Bot',
              isPublic: true,
            })),
            upvotesCount: r.upvotesCount || 0,
            hasUserUpvoted: false,
            createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : new Date().toISOString(),
            updatedAt: r.updatedAt ? new Date(r.updatedAt).toISOString() : new Date().toISOString(),
            assignedWorkerName: r.assignedWorker?.name || r.assignedWorker?.fullName,
            department: r.department?.name || 'General Municipal Services',
          }));
          setReports(mappedReports);
          setSelectedReport(mappedReports[0]);
        }
      }
    } catch (e) {
      console.warn('Smart search error', e);
    } finally {
      setIsSmartSearching(false);
    }
  };

  const clearSmartSearch = () => {
    setSmartSearchResult(null);
    setSearchQuery('');
    fetchReports();
  };

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await reportService.getReports({
        city: currentCity.id,
        category: selectedCategory,
        status: selectedStatus,
        severity: selectedSeverity,
        searchQuery,
        locality: localityFilter,
        sortBy,
      });
      setReports(res.data);
      if (res.data.length > 0 && !selectedReport) {
        setSelectedReport(res.data[0]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
    analyticsService.getCityMetrics(currentCity.id).then((res) => {
      setHotspots(res.data.hotspots);
    });
  }, [currentCity, selectedCategory, selectedStatus, selectedSeverity, sortBy, localityFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchReports();
  };

  const resetFilters = () => {
    setSelectedCategory('all');
    setSelectedStatus('all');
    setSelectedSeverity('all');
    setSortBy('newest');
    setSearchQuery('');
    setLocalityFilter('');
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 space-y-6 w-full min-w-0">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 w-full min-w-0">
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
            <span className="break-words">Explore Civic Issues in {currentCity.name}</span>
            <span className="text-xs px-2.5 py-1 rounded-full bg-civic-100 dark:bg-civic-900 text-civic-800 dark:text-civic-200 font-bold border border-civic-200 dark:border-civic-800 shrink-0">
              {currentCity.district} District • {currentCity.state}
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5 break-words">
            Discover community reports, upvote nearby hazards, and inspect resolution timelines in {currentCity.municipalCorporation}.
          </p>
        </div>

        {/* View Switcher & Heatmap Toggle */}
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          {/* Heatmap Toggle */}
          <button
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={cn(
              'px-3 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1.5 transition-colors',
              showHeatmap
                ? 'bg-amber-50 border-amber-300 text-amber-900 dark:bg-amber-950 dark:border-amber-800 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            )}
            title="Toggle cluster heatmap overlay"
          >
            <Flame className={cn('w-3.5 h-3.5', showHeatmap ? 'text-amber-600' : 'text-slate-400')} />
            <span>{showHeatmap ? 'Heatmap On' : 'Hotspot Heatmap'}</span>
          </button>

          {/* Desktop/Tablet View Mode Toggles */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5 border border-slate-200 dark:border-slate-700 text-xs font-medium">
            <button
              onClick={() => setViewMode('split')}
              className={cn(
                'px-2.5 py-1 rounded-md transition-colors hidden lg:flex items-center gap-1',
                viewMode === 'split' ? 'bg-white dark:bg-slate-700 font-bold shadow-xs' : 'text-slate-500'
              )}
            >
              Split View
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={cn(
                'px-2.5 py-1 rounded-md transition-colors flex items-center gap-1',
                viewMode === 'map' ? 'bg-white dark:bg-slate-700 font-bold shadow-xs' : 'text-slate-500'
              )}
            >
              <MapIcon className="w-3.5 h-3.5" />
              <span>Map Only</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn(
                'px-2.5 py-1 rounded-md transition-colors flex items-center gap-1',
                viewMode === 'list' ? 'bg-white dark:bg-slate-700 font-bold shadow-xs' : 'text-slate-500'
              )}
            >
              <ListIcon className="w-3.5 h-3.5" />
              <span>List Only</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter and Search Controls */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by keyword, street name, or ticket number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-civic-500 text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex items-center gap-2">
            <Button type="submit" size="sm" variant="primary">
              Search
            </Button>
            <button
              type="button"
              onClick={() => handleSmartSearch()}
              disabled={!searchQuery.trim() || isSmartSearching}
              className="px-3 py-1.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5 disabled:opacity-40"
              title="Natural language search (e.g. 'Show pending road issues in Kanpur')"
            >
              <Sparkles className={cn('w-3.5 h-3.5', isSmartSearching && 'animate-spin')} />
              <span>Smart Search</span>
            </button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              leftIcon={<SlidersHorizontal className="w-3.5 h-3.5" />}
              onClick={() => setFiltersOpen(!filtersOpen)}
            >
              Filters
            </Button>
            {(selectedCategory !== 'all' || selectedStatus !== 'all' || selectedSeverity !== 'all' || localityFilter) && (
              <Button type="button" size="sm" variant="ghost" onClick={resetFilters} title="Reset all filters">
                <RotateCcw className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        </form>

        {/* Expandable Filter Row */}
        {filtersOpen && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 text-xs animate-in fade-in-50">
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as any)}
                className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
              >
                <option value="all">All Categories</option>
                <option value="roads">Roads & Potholes</option>
                <option value="streetlights">Street Lights</option>
                <option value="garbage">Garbage & Waste</option>
                <option value="drainage">Drainage & Sewage</option>
                <option value="water_supply">Water Supply</option>
                <option value="sanitation">Sanitation</option>
                <option value="public_infrastructure">Public Infrastructure</option>
                <option value="other">Other Issues</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Status</label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as any)}
                className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
              >
                <option value="all">All Statuses</option>
                <option value="submitted">Submitted</option>
                <option value="under_review">Under Review</option>
                <option value="verified">Verified</option>
                <option value="assigned">Assigned</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="reopened">Reopened</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Severity</label>
              <select
                value={selectedSeverity}
                onChange={(e) => setSelectedSeverity(e.target.value as any)}
                className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
              >
                <option value="all">All Severities</option>
                <option value="critical">Critical</option>
                <option value="high">High Priority</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Locality</label>
              <select
                value={localityFilter}
                onChange={(e) => setLocalityFilter(e.target.value)}
                className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
              >
                <option value="">All Localities</option>
                {currentCity.localities.map((loc) => (
                  <option key={loc.id} value={loc.name}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-500 mb-1">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="w-full p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
              >
                <option value="newest">Newest First</option>
                <option value="upvotes">Most Upvoted</option>
                <option value="severity">Highest Severity</option>
                <option value="pending">Longest Pending</option>
              </select>
            </div>
          </div>
        )}
        {/* Smart Search Interpretation Card */}
        {smartSearchResult && (
          <div className="p-3.5 bg-gradient-to-r from-cyan-50/90 via-blue-50/70 to-indigo-50/90 dark:from-slate-800 dark:via-cyan-950/40 dark:to-slate-800 border border-cyan-200 dark:border-cyan-800/60 rounded-xl space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="p-1 rounded-lg bg-cyan-600 text-white">
                  <Sparkles className="w-3.5 h-3.5" />
                </span>
                <span className="font-bold text-slate-900 dark:text-white">
                  Smart AI Search: "{smartSearchResult.query.rawQuery}"
                </span>
              </div>
              <button
                type="button"
                onClick={clearSmartSearch}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white"
                title="Clear smart search"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-slate-700 dark:text-slate-300 font-medium">
              {smartSearchResult.explanation}
            </p>

            {/* If it's a departmental or civic inquiry question */}
            {smartSearchResult.query.civicAnswer && (
              <div className="p-2.5 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 leading-relaxed font-normal">
                🏛️ <span className="font-semibold">Civic Guidance:</span> {smartSearchResult.query.civicAnswer}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Main Content Area based on View Mode */}
      {loading ? (
        <LoadingState message="Fetching live problems from municipal records..." />
      ) : reports.length === 0 ? (
        <EmptyState
          title="No Matching Reports Found"
          description={`No civic problems found matching your current filters in ${currentCity.name}. Try broadening your search or file a new grievance.`}
          actionLabel="File a New Problem"
          onAction={() => (window.location.href = '/report/new')}
        />
      ) : (
        <div className="space-y-4">
          {/* Split View (Desktop default) */}
          {viewMode === 'split' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Report Cards Scrollable */}
              <div className="lg:col-span-5 space-y-4 max-h-[820px] overflow-y-auto pr-1">
                <div className="text-xs font-semibold text-slate-500 px-1">
                  Showing {reports.length} reports in {currentCity.name}
                </div>
                {reports.length === 0 ? (
                  <EmptyState
                    icon={<MapPin className="w-6 h-6 text-civic-600" />}
                    title={`No reports in ${currentCity.name} yet`}
                    description="No public issues have been logged here yet. Be the first to report a problem to the municipal corporation!"
                    actionLabel="Report a Problem"
                    onAction={() => navigate('/report')}
                  />
                ) : (
                  reports.map((report) => (
                    <ProblemCard
                      key={report.id}
                      report={report}
                      compact={true}
                      onUpvoteToggle={(id, newCount) => {
                        setReports((prev) =>
                          prev.map((r) => (r.id === id ? { ...r, upvotesCount: newCount } : r))
                        );
                      }}
                    />
                  ))
                )}
              </div>

              {/* Right Column: Sticky Leaflet Map */}
              <div className="lg:col-span-7 sticky top-24">
                <CityMap
                  center={
                    selectedReport
                      ? [selectedReport.location.lat, selectedReport.location.lng]
                      : [currentCity.lat, currentCity.lng]
                  }
                  zoom={13}
                  reports={reports}
                  selectedReportId={selectedReport?.id}
                  onSelectReport={(r) => setSelectedReport(r)}
                  showHeatmap={showHeatmap}
                  hotspots={hotspots}
                  className="h-[800px] w-full"
                />
              </div>
            </div>
          )}

          {/* Map Only View */}
          {viewMode === 'map' && (
            <div className="w-full">
              <CityMap
                center={[currentCity.lat, currentCity.lng]}
                zoom={13}
                reports={reports}
                selectedReportId={selectedReport?.id}
                onSelectReport={(r) => setSelectedReport(r)}
                showHeatmap={showHeatmap}
                hotspots={hotspots}
                className="h-[750px] w-full"
              />
            </div>
          )}

          {/* List Only View */}
          {viewMode === 'list' && (
            reports.length === 0 ? (
              <EmptyState
                icon={<MapPin className="w-6 h-6 text-civic-600" />}
                title={`No reports in ${currentCity.name} yet`}
                description="No public issues have been logged here yet. Be the first to report a problem to the municipal corporation!"
                actionLabel="Report a Problem"
                onAction={() => navigate('/report')}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {reports.map((report) => (
                  <ProblemCard key={report.id} report={report} />
                ))}
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
};
