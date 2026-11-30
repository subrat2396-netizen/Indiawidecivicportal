import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useCity } from '@/context/CityContext';
import { ideaService } from '@/services/ideaService';
import { CommunityIdea, IdeaCategory, IdeaStatus } from '@/types/idea';
import { Button } from '@/components/common/Button';
import { LoadingState } from '@/components/common/LoadingState';
import {
  Lightbulb,
  PlusCircle,
  ThumbsUp,
  MessageSquare,
  MapPin,
  Building2,
  Sparkles,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  ArrowRight,
  Bookmark,
  Share2,
  SlidersHorizontal,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export const IdeasFeedPage: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { currentCity } = useCity();
  const [searchParams, setSearchParams] = useSearchParams();

  const [ideas, setIdeas] = useState<CommunityIdea[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState<string>(searchParams.get('cat') || 'all');
  const [selectedLocality, setSelectedLocality] = useState<string>(searchParams.get('loc') || 'all');
  const [selectedStatus, setSelectedStatus] = useState<string>(searchParams.get('status') || 'all');
  const [resourceReuseOnly, setResourceReuseOnly] = useState<boolean>(searchParams.get('reuse') === 'true');
  const [sortBy, setSortBy] = useState<'most_upvoted' | 'most_discussed' | 'recent'>(
    (searchParams.get('sort') as any) || 'most_upvoted'
  );

  const fetchIdeas = async () => {
    setLoading(true);
    try {
      const res = await ideaService.getIdeas({
        cityId: currentCity.id,
        category: selectedCategory !== 'all' ? selectedCategory : undefined,
        locality: selectedLocality !== 'all' ? selectedLocality : undefined,
        status: selectedStatus !== 'all' ? selectedStatus : undefined,
        ideaType: resourceReuseOnly ? 'resource_reuse' : undefined,
        searchQuery: searchQuery || undefined,
        sortBy,
      });
      setIdeas(res.data || []);
    } catch (e) {
      console.error('Failed to load ideas', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIdeas();
  }, [currentCity, selectedCategory, selectedLocality, selectedStatus, resourceReuseOnly, sortBy]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchIdeas();
  };

  const handleUpvote = async (ideaId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      window.location.href = '/login';
      return;
    }

    try {
      const res = await ideaService.toggleUpvote(ideaId);
      setIdeas((prev) =>
        prev.map((item) =>
          item.id === ideaId
            ? { ...item, hasUpvoted: res.data.hasUpvoted, upvotesCount: res.data.upvotesCount }
            : item
        )
      );
    } catch (err) {
      console.error('Failed upvoting idea', err);
    }
  };

  const getStatusBadge = (status: IdeaStatus) => {
    switch (status) {
      case 'approved':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Approved for Implementation
          </span>
        );
      case 'in_progress':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-cyan-100 text-cyan-800 dark:bg-cyan-950/80 dark:text-cyan-300 border border-cyan-300 dark:border-cyan-800 flex items-center gap-1">
            <Clock className="w-3 h-3" /> Groundwork In Progress
          </span>
        );
      case 'feasibility_check':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 border border-blue-300 dark:border-blue-800 flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Feasibility Study
          </span>
        );
      case 'under_review':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-300 dark:border-amber-800 flex items-center gap-1">
            <Clock className="w-3 h-3" /> Under Official Review
          </span>
        );
      case 'implemented':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 border border-purple-300 dark:border-purple-800 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Implemented
          </span>
        );
      case 'rejected':
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400 border border-slate-300 dark:border-slate-700">
            Reviewed (Not Feasible)
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            Community Submitted
          </span>
        );
    }
  };

  const getCategoryLabel = (cat: string) => {
    const labels: Record<string, string> = {
      transport_mobility: 'Transport & Mobility',
      clean_energy: 'Clean Energy',
      waste_reduction: 'Waste Reduction',
      accessibility: 'Accessibility & Inclusivity',
      parks_public_spaces: 'Parks & Public Spaces',
      public_safety: 'Public Safety',
      resource_reuse: 'Government Resource Reuse',
      other: 'Other Community Ideas',
    };
    return labels[cat] || cat.replace(/_/g, ' ');
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8 w-full min-w-0">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800 w-full min-w-0">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 shrink-0">
              <Lightbulb className="w-6 h-6" />
            </span>
            <div className="min-w-0 flex-1">
              <span className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                Community Problem Solving & Civic Upgrades
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-0.5 break-words">
                Community Ideas & Improvements
              </h1>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-2xl break-words">
            Propose solutions, suggest better reuse of unused government resources, discuss practical ideas with your community, and collaborate with municipal engineers in {currentCity.name}.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Link to="/ideas/new">
            <Button
              size="md"
              variant="primary"
              className="bg-amber-600 hover:bg-amber-500 text-white shadow-md font-semibold"
              leftIcon={<PlusCircle className="w-4 h-4" />}
            >
              Suggest an Improvement
            </Button>
          </Link>
        </div>
      </div>

      {/* Mode Tabs: All Ideas vs Government Resource Reuse */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setResourceReuseOnly(false)}
            className={cn(
              'px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2',
              !resourceReuseOnly
                ? 'bg-amber-500 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            )}
          >
            <Lightbulb className="w-4 h-4" />
            <span>All Community Ideas</span>
          </button>
          <button
            onClick={() => setResourceReuseOnly(true)}
            className={cn(
              'px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2',
              resourceReuseOnly
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            )}
          >
            <Building2 className="w-4 h-4" />
            <span>Government Resource Reuse Proposals</span>
          </button>
        </div>

        {/* Sort Controls */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400 font-medium">Sort By:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200"
          >
            <option value="most_upvoted">Most Upvoted</option>
            <option value="most_discussed">Most Discussed</option>
            <option value="recent">Recently Submitted</option>
          </select>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search community improvements, solar hubs, cycle paths, or vacant public buildings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white"
            />
          </div>
          <Button type="submit" size="sm" variant="outline">
            Search
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-2.5 pt-1 text-xs">
          <span className="text-slate-500 font-medium flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-civic-600" /> Filters:
          </span>

          {/* Category */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200"
          >
            <option value="all">All Categories</option>
            <option value="transport_mobility">Transport & Mobility</option>
            <option value="clean_energy">Clean Energy</option>
            <option value="waste_reduction">Waste Reduction</option>
            <option value="accessibility">Accessibility & Inclusivity</option>
            <option value="parks_public_spaces">Parks & Public Spaces</option>
            <option value="public_safety">Public Safety</option>
            <option value="resource_reuse">Government Resource Reuse</option>
            <option value="other">Other Community Ideas</option>
          </select>

          {/* Locality */}
          <select
            value={selectedLocality}
            onChange={(e) => setSelectedLocality(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200"
          >
            <option value="all">All Localities / Wards</option>
            {currentCity.localities?.map((loc) => (
              <option key={loc.name} value={loc.name}>
                {loc.name}
              </option>
            ))}
          </select>

          {/* Status */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200"
          >
            <option value="all">All Statuses</option>
            <option value="submitted">Community Submitted</option>
            <option value="under_review">Under Official Review</option>
            <option value="feasibility_check">Feasibility Study</option>
            <option value="approved">Approved for Implementation</option>
            <option value="in_progress">In Progress</option>
            <option value="implemented">Implemented</option>
          </select>

          {(selectedCategory !== 'all' || selectedLocality !== 'all' || selectedStatus !== 'all' || searchQuery) && (
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSelectedLocality('all');
                setSelectedStatus('all');
                setSearchQuery('');
              }}
              className="text-amber-600 dark:text-amber-400 hover:underline font-semibold ml-auto text-[11px]"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Ideas Cards Grid */}
      {loading ? (
        <LoadingState message={`Fetching community ideas for ${currentCity.name}...`} />
      ) : ideas.length === 0 ? (
        <div className="text-center py-16 px-4 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
            <Lightbulb className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              No Community Ideas Found Matching Filters
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
              Be the first community member to propose a valuable civic improvement or public asset reuse in {currentCity.name}!
            </p>
          </div>
          <Link to="/ideas/new">
            <Button size="md" variant="primary" className="bg-amber-600 hover:bg-amber-500 text-white font-semibold">
              Suggest an Improvement
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ideas.map((idea) => (
            <Link
              key={idea.id}
              to={`/ideas/${idea.id}`}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-500/60 transition-all hover:shadow-lg flex flex-col justify-between overflow-hidden group"
            >
              <div>
                {/* Optional Media Thumbnail */}
                {idea.mediaUrls && idea.mediaUrls.length > 0 && (
                  <div className="h-44 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden relative">
                    <img
                      src={idea.mediaUrls[0]}
                      alt={idea.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-2.5 right-2.5">
                      {getStatusBadge(idea.status)}
                    </div>
                  </div>
                )}

                <div className="p-5 space-y-3">
                  {/* Badge Row (If no media, status shows here) */}
                  {(!idea.mediaUrls || idea.mediaUrls.length === 0) && (
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      {getStatusBadge(idea.status)}
                      <span className="text-[10px] text-slate-400 font-mono">#{idea.ideaNumber}</span>
                    </div>
                  )}

                  {/* Category & Reuse Tags */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-900">
                      {getCategoryLabel(idea.category)}
                    </span>
                    {idea.hasResourceReuse && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-900 flex items-center gap-1">
                        <Building2 className="w-3 h-3" /> Public Asset Reuse
                      </span>
                    )}
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-base group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors line-clamp-2">
                      {idea.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 mt-1.5 leading-relaxed">
                      {idea.description}
                    </p>
                  </div>

                  {/* Location & Author */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300 truncate max-w-[170px]">
                      <MapPin className="w-3.5 h-3.5 text-civic-600 shrink-0" />
                      {idea.locality}, {idea.city}
                    </span>
                    <span>By {idea.authorNameMasked}</span>
                  </div>
                </div>
              </div>

              {/* Action Bar Footer */}
              <div className="px-5 py-3 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={(e) => handleUpvote(idea.id, e)}
                  className={cn(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-colors',
                    idea.hasUpvoted
                      ? 'bg-amber-500 text-white shadow-sm'
                      : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-amber-50 hover:text-amber-700 border border-slate-200 dark:border-slate-600'
                  )}
                  title="Upvote to show community support"
                >
                  <ThumbsUp className="w-3.5 h-3.5" />
                  <span>{idea.upvotesCount}</span>
                </button>

                <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400 text-xs">
                  <span className="flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5" />
                    {idea.commentsCount}
                  </span>
                  <span className="text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                    Explore <ArrowRight className="w-3 h-3 ml-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};
