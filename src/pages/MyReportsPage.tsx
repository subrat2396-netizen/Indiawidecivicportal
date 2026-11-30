import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { reportService } from '@/services/reportService';
import { CivicReport } from '@/types/report';
import { ProblemCard } from '@/components/cards/ProblemCard';
import { Button } from '@/components/common/Button';
import { LoadingState } from '@/components/common/LoadingState';
import { EmptyState } from '@/components/common/EmptyState';
import { PlusCircle, FileText, ThumbsUp, CheckCircle, Clock } from 'lucide-react';

export const MyReportsPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'my' | 'upvoted'>('my');
  const [reports, setReports] = useState<CivicReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    reportService
      .getReports({
        onlyMyReports: activeTab === 'my',
        onlyUpvoted: activeTab === 'upvoted',
      })
      .then((res) => {
        setReports(res.data);
        setLoading(false);
      });
  }, [activeTab]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            My Civic Grievance History
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Track status updates, uploaded resolution proofs, and community upvotes for your filed reports.
          </p>
        </div>

        <Link to="/report/new">
          <Button variant="primary" leftIcon={<PlusCircle className="w-4 h-4" />}>
            Report New Problem
          </Button>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 text-xs font-semibold gap-2">
        <button
          onClick={() => setActiveTab('my')}
          className={`pb-3 px-4 border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'my'
              ? 'border-civic-600 text-civic-700 dark:text-civic-300 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>My Filed Reports</span>
        </button>

        <button
          onClick={() => setActiveTab('upvoted')}
          className={`pb-3 px-4 border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'upvoted'
              ? 'border-civic-600 text-civic-700 dark:text-civic-300 font-bold'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <ThumbsUp className="w-4 h-4" />
          <span>Reports I Upvoted</span>
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <LoadingState message="Loading your civic history..." />
      ) : reports.length === 0 ? (
        <EmptyState
          title={activeTab === 'my' ? 'No Filed Reports Yet' : 'No Upvoted Reports'}
          description={
            activeTab === 'my'
              ? 'You have not submitted any civic complaints yet. Report a pothole or streetlight issue to get started.'
              : 'You have not upvoted any reports yet. Explore city issues to support neighborhood priorities.'
          }
          actionLabel={activeTab === 'my' ? 'Report a Problem' : 'Explore Issues'}
          onAction={() => (window.location.href = activeTab === 'my' ? '/report/new' : '/explore')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reports.map((report) => (
            <ProblemCard key={report.id} report={report} />
          ))}
        </div>
      )}
    </div>
  );
};
