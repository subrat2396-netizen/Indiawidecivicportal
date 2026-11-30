import React, { useState, useEffect } from 'react';
import { useCity } from '@/context/CityContext';
import { newsService } from '@/services/newsService';
import { NewsItem, NewsCategory, NewsSource } from '@/types/news';
import { NewsCard } from '@/components/cards/NewsCard';
import { Button } from '@/components/common/Button';
import { LoadingState } from '@/components/common/LoadingState';
import { EmptyState } from '@/components/common/EmptyState';
import {
  Newspaper,
  Search,
  Bookmark,
  Bell,
  MapPin,
  Building,
  AlertTriangle,
  RotateCcw,
  Check,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export const NewsPage: React.FC = () => {
  const { currentCity, setCityModalOpen } = useCity();

  const [newsList, setNewsList] = useState<NewsItem[]>([]);
  const [sources, setSources] = useState<NewsSource[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlySaved, setOnlySaved] = useState(false);
  const [sortBy, setSortBy] = useState<'latest' | 'oldest'>('latest');

  const fetchNews = async () => {
    setLoading(true);
    try {
      const [newsRes, sourcesRes] = await Promise.all([
        newsService.getCityNews({
          city: currentCity.name,
          category: selectedCategory,
          searchQuery,
          onlySaved,
          sortBy,
        }),
        newsService.getSources(),
      ]);
      setNewsList(newsRes.data);
      setSources(sourcesRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, [currentCity, selectedCategory, onlySaved, sortBy]);

  const handleToggleFollow = async (sourceId: string) => {
    await newsService.toggleFollowSource(sourceId);
    const updated = await newsService.getSources();
    setSources(updated.data);
  };

  const categories: { id: NewsCategory | 'all'; label: string }[] = [
    { id: 'all', label: 'All News' },
    { id: 'emergency_alerts', label: 'Emergency Alerts' },
    { id: 'traffic', label: 'Traffic Advisories' },
    { id: 'gov_notices', label: 'Government Notices' },
    { id: 'weather_alerts', label: 'Weather Alerts' },
    { id: 'civic_issues', label: 'Civic Updates' },
    { id: 'newspaper_headlines', label: 'Newspaper Headlines' },
    { id: 'events', label: 'Public Meetings' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-teal-100 dark:bg-teal-950 text-teal-800 dark:text-teal-200">
              <Newspaper className="w-5 h-5" />
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              My City News & Newspaper
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time municipal advisories, traffic diversions, weather warnings, and licensed civic headlines for <strong>{currentCity.name}</strong>.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Active City Button */}
          <Button
            size="sm"
            variant="outline"
            leftIcon={<MapPin className="w-4 h-4 text-civic-600" />}
            onClick={() => setCityModalOpen(true)}
          >
            City: {currentCity.name} (Change)
          </Button>

          {/* Saved Bookmarks Toggle */}
          <Button
            size="sm"
            variant={onlySaved ? 'primary' : 'outline'}
            leftIcon={<Bookmark className="w-3.5 h-3.5" />}
            onClick={() => setOnlySaved(!onlySaved)}
          >
            {onlySaved ? 'Showing Saved' : 'Saved News'}
          </Button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 text-xs font-semibold scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={cn(
              'px-3.5 py-2 rounded-xl whitespace-nowrap transition-colors',
              selectedCategory === cat.id
                ? 'bg-civic-700 text-white shadow-xs'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
            )}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Main Grid: Articles (Left 8) + Followed Sources (Right 4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: News Items */}
        <div className="lg:col-span-8 space-y-6">
          {/* Search Row */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchNews();
            }}
            className="flex gap-2"
          >
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search headline, authority, or keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-civic-500 text-slate-900 dark:text-white"
              />
            </div>
            <Button type="submit" size="sm" variant="primary">
              Filter
            </Button>
          </form>

          {loading ? (
            <LoadingState message={`Fetching official advisories for ${currentCity.name}...`} />
          ) : newsList.length === 0 ? (
            <EmptyState
              title="No Recent Bulletins"
              description={`There are currently no active public alerts or news items matching your criteria in ${currentCity.name}.`}
              actionLabel="Reset Filters"
              onAction={() => {
                setSelectedCategory('all');
                setOnlySaved(false);
                setSearchQuery('');
              }}
            />
          ) : (
            <div className="space-y-4">
              {newsList.map((item) => (
                <NewsCard key={item.id} news={item} />
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Followed Sources & Notification Preferences */}
        <div className="lg:col-span-4 space-y-6 sticky top-24">
          {/* Verified Sources Panel */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-teal-600" />
                <span>Verified City News Sources</span>
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Licensed feeds and municipal commissionerate gazettes.
              </p>
            </div>

            <div className="space-y-2.5">
              {sources.map((src) => (
                <div
                  key={src.id}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-slate-800 dark:text-slate-200 block truncate">
                      {src.name}
                    </span>
                    <span className="text-[10px] text-slate-400 capitalize">
                      {src.isOfficialGovt ? 'Official Govt Agency' : 'Licensed Press Partner'}
                    </span>
                  </div>

                  <button
                    onClick={() => handleToggleFollow(src.id)}
                    className={cn(
                      'px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors shrink-0 flex items-center gap-1',
                      src.isFollowed
                        ? 'bg-teal-50 text-teal-700 border border-teal-200 dark:bg-teal-950 dark:text-teal-300'
                        : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 hover:bg-slate-100'
                    )}
                  >
                    {src.isFollowed ? (
                      <>
                        <Check className="w-3 h-3 text-teal-600" />
                        <span>Following</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3 h-3" />
                        <span>Follow</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Copyright & Licensing Transparency Note */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs text-slate-500 space-y-1.5">
            <span className="font-bold text-slate-700 dark:text-slate-300 block">
              Editorial & Fair Use Disclaimer
            </span>
            <p className="text-[11px] leading-relaxed">
              Newspaper excerpts and summaries are displayed in accordance with fair-use guidelines and publisher syndication links. Clicking "Read Original" routes directly to the authorized publisher's digital edition.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
