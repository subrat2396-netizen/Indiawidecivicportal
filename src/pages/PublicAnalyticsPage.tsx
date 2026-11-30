import React, { useState, useEffect } from 'react';
import { useCity } from '@/context/CityContext';
import { analyticsService } from '@/services/analyticsService';
import { CityMetrics } from '@/types/analytics';
import { CityMap } from '@/components/map/CityMap';
import { StatCard } from '@/components/cards/StatCard';
import { Button } from '@/components/common/Button';
import { LoadingState } from '@/components/common/LoadingState';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  BarChart3,
  Layers,
  MapPin,
  Flame,
  CheckCircle,
  Clock,
  Shield,
  Filter,
  Download,
  AlertTriangle,
  Info,
} from 'lucide-react';

export const PublicAnalyticsPage: React.FC = () => {
  const { currentCity } = useCity();
  const [metrics, setMetrics] = useState<CityMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [showHeatmap, setShowHeatmap] = useState(true);

  useEffect(() => {
    setLoading(true);
    analyticsService.getCityMetrics(currentCity.id).then((res) => {
      setMetrics(res.data);
      setLoading(false);
    });
  }, [currentCity]);

  if (loading || !metrics) {
    return <LoadingState message={`Aggregating civic transparency records for ${currentCity.name}...`} />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header with City Selector & Notice */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-civic-100 dark:bg-civic-950 text-civic-700 dark:text-civic-300">
              <BarChart3 className="w-5 h-5" />
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Public Transparency & City Analytics
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Open municipal grievance metrics and SLA compliance for {currentCity.name} ({currentCity.municipalCorporation}).
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Demo Data Disclaimer Badge */}
          <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-amber-100 text-amber-900 dark:bg-amber-950/80 dark:text-amber-200 border border-amber-300 dark:border-amber-800 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-amber-600" /> Demo Dataset
          </span>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Registered Reports"
          value={metrics.totalReports.toLocaleString('en-IN')}
          subtext="Lifetime complaints filed"
          icon={<Layers className="w-5 h-5" />}
        />
        <StatCard
          label="Resolved & Verified"
          value={metrics.resolvedReports.toLocaleString('en-IN')}
          badge={`${metrics.overallResolutionRate}%`}
          subtext="Photographic proof verified"
          icon={<CheckCircle className="w-5 h-5 text-emerald-600" />}
        />
        <StatCard
          label="Active In-Progress / Review"
          value={metrics.unresolvedReports.toLocaleString('en-IN')}
          subtext="Assigned to field workers"
          icon={<Clock className="w-5 h-5 text-amber-600" />}
        />
        <StatCard
          label="Average Pending Duration"
          value={`${metrics.averagePendingDays} Days`}
          subtext="Target SLA: 4.0 Days"
          trend={{ value: '12% Faster', isPositive: true }}
          icon={<Shield className="w-5 h-5 text-blue-600" />}
        />
      </div>

      {/* Interactive Map with Problem Hotspots / Heatmap Toggle */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Flame className="w-5 h-5 text-red-500" />
              <span>Grievance Hotspot Density Map</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Aggregated problem clusters across {currentCity.name}. Private citizen addresses are masked to preserve privacy.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant={showHeatmap ? 'primary' : 'outline'}
              onClick={() => setShowHeatmap(!showHeatmap)}
              leftIcon={<Flame className="w-3.5 h-3.5" />}
            >
              {showHeatmap ? 'Heatmap Overlay Active' : 'Toggle Heatmap Circles'}
            </Button>
          </div>
        </div>

        <CityMap
          center={[currentCity.lat, currentCity.lng]}
          zoom={12}
          showHeatmap={showHeatmap}
          hotspots={metrics.hotspots}
          className="h-[420px] w-full"
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          {metrics.hotspots.slice(0, 3).map((hs) => (
            <div
              key={hs.id}
              className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs"
            >
              <div className="font-bold text-slate-900 dark:text-white flex items-center justify-between">
                <span>{hs.locality}</span>
                <span className="text-red-600 font-semibold">{hs.activeReportsCount} issues</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">Top: {hs.category}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Grid: Monthly Trend & Category Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Trend Area Chart */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              6-Month Submission vs. Resolution Velocity
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Comparison between citizen complaint influx and field completion rate.
            </p>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.monthlyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSub" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0c8de7" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#0c8de7" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorRes" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis dataKey="month" textAnchor="end" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderColor: '#334155',
                    color: '#f8fafc',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Area type="monotone" dataKey="submitted" stroke="#0c8de7" fillOpacity={1} fill="url(#colorSub)" name="Submitted Reports" />
                <Area type="monotone" dataKey="resolved" stroke="#10b981" fillOpacity={1} fill="url(#colorRes)" name="Resolved Reports" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Categories Bar Chart */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Grievances by Infrastructure Category
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Distribution of complaints received across municipal departments.
            </p>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.categories} layout="vertical" margin={{ top: 5, right: 20, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="category" type="category" tick={{ fontSize: 10 }} width={90} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderColor: '#334155',
                    color: '#f8fafc',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="resolved" fill="#10b981" name="Resolved" stackId="a" radius={[0, 0, 0, 0]} />
                <Bar dataKey="pending" fill="#f59e0b" name="Pending" stackId="a" radius={[0, 4, 4, 0]} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Ward Level Transparency Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Ward-Level Redressal Performance
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Accountability metrics by ward number and administrative zone.
            </p>
          </div>

          <span className="text-[11px] text-slate-400">
            Updated Daily at 12:00 AM IST
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 uppercase font-semibold text-[10px] tracking-wider border-y border-slate-200 dark:border-slate-700">
              <tr>
                <th className="py-3 px-4">Ward # & Name</th>
                <th className="py-3 px-4">Total Filed</th>
                <th className="py-3 px-4">Resolved</th>
                <th className="py-3 px-4">Pending</th>
                <th className="py-3 px-4">Resolution Rate</th>
                <th className="py-3 px-4">Avg Duration</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {metrics.wards.map((w) => (
                <tr key={w.wardNumber} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                    Ward {w.wardNumber}: {w.wardName}
                  </td>
                  <td className="py-3 px-4">{w.total.toLocaleString('en-IN')}</td>
                  <td className="py-3 px-4 text-emerald-600 font-semibold">{w.resolved}</td>
                  <td className="py-3 px-4 text-amber-600 font-semibold">{w.pending}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-slate-200 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-emerald-500 h-full rounded-full"
                          style={{ width: `${w.resolutionRate}%` }}
                        />
                      </div>
                      <span className="font-semibold">{w.resolutionRate}%</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono">{w.avgResolutionDays} Days</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
