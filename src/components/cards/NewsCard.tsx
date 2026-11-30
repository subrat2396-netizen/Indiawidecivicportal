import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { NewsItem } from '@/types/news';
import { newsService } from '@/services/newsService';
import { formatDateTime, formatRelativeTime } from '@/utils/formatters';
import {
  Bookmark,
  ExternalLink,
  AlertTriangle,
  ShieldCheck,
  Building,
  Clock,
  Link as LinkIcon,
  Check,
} from 'lucide-react';
import { cn } from '@/utils/cn';

interface NewsCardProps {
  news: NewsItem;
  onBookmarkToggle?: (newsId: string, isSaved: boolean) => void;
  isInitiallySaved?: boolean;
}

export const NewsCard: React.FC<NewsCardProps> = ({
  news,
  onBookmarkToggle,
  isInitiallySaved = false,
}) => {
  const [isSaved, setIsSaved] = useState(isInitiallySaved);
  const [copied, setCopied] = useState(false);

  const handleBookmark = async () => {
    const res = await newsService.toggleSaveNews(news.id);
    setIsSaved(res.data);
    if (onBookmarkToggle) onBookmarkToggle(news.id, res.data);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(news.sourceUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <article
      className={cn(
        'bg-white dark:bg-slate-900 rounded-2xl border transition-all shadow-sm hover:shadow-civic-hover flex flex-col justify-between p-5 space-y-4',
        news.isEmergencyAlert
          ? 'border-red-300 dark:border-red-900 bg-red-50/20 dark:bg-red-950/20'
          : news.isOfficialNotice
          ? 'border-blue-200 dark:border-blue-900/60 bg-blue-50/15 dark:bg-blue-950/20'
          : 'border-slate-200 dark:border-slate-800'
      )}
    >
      <div className="space-y-3">
        {/* Category & Badges Header */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            {news.isEmergencyAlert && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 border border-red-200 dark:border-red-800 animate-pulse">
                <AlertTriangle className="w-3 h-3 text-red-600" /> Emergency Alert
              </span>
            )}
            {news.isOfficialNotice && !news.isEmergencyAlert && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                <ShieldCheck className="w-3 h-3 text-blue-600" /> Official Notice
              </span>
            )}
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {news.category.replace('_', ' ')}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleBookmark}
              className={cn(
                'p-1.5 rounded-lg border transition-colors',
                isSaved
                  ? 'bg-civic-100 border-civic-300 text-civic-700 dark:bg-civic-950 dark:border-civic-800 dark:text-civic-300'
                  : 'border-slate-200 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800 text-slate-400'
              )}
              title={isSaved ? 'Remove from bookmarks' : 'Save article'}
            >
              <Bookmark className={cn('w-3.5 h-3.5', isSaved && 'fill-current')} />
            </button>
            <button
              onClick={handleShare}
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800 text-slate-400 transition-colors"
              title="Copy news link"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <LinkIcon className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Headline */}
        <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
          {news.headline}
        </h3>

        {/* Short Summary / Permitted Excerpt */}
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {news.summary}
        </p>

        {/* Connected Report Link (Requirement 15: connect civic news to relevant reports) */}
        {news.relatedReportId && (
          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-slate-300 font-medium truncate mr-2">
              Related Problem: <span className="text-civic-600">{news.relatedReportTitle}</span>
            </span>
            <Link
              to={`/reports/${news.relatedReportId}`}
              className="text-civic-600 hover:underline font-semibold shrink-0"
            >
              View Ticket →
            </Link>
          </div>
        )}

        {/* Tags */}
        {news.tags && news.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {news.tags.map((t) => (
              <span
                key={t}
                className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 font-medium"
              >
                #{t}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer Info: Source, Timestamp, and Read Original Link */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 text-xs">
        <div className="text-slate-500 dark:text-slate-400">
          <div className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1">
            <Building className="w-3 h-3 text-slate-400" />
            <span>{news.sourceName}</span>
          </div>
          <span className="text-[11px] text-slate-400">
            {formatRelativeTime(news.publishedAt)} • {news.city}
          </span>
        </div>

        <a
          href={news.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold text-xs transition-colors shrink-0"
        >
          <span>Read Original</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </article>
  );
};
