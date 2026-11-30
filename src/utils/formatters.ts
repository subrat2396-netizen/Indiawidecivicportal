export function formatRelativeTime(dateString: string): string {
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;

    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateString;
  }
}

export function formatDate(dateString: string): string {
  try {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return dateString;
  }
}

export function formatDateTime(dateString: string): string {
  try {
    return new Date(dateString).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateString;
  }
}

export function formatIndianNumber(num: number): string {
  return new Intl.NumberFormat('en-IN').format(num);
}

export function getStatusBadgeConfig(status: string) {
  switch (status.toLowerCase()) {
    case 'submitted':
      return {
        label: 'Submitted',
        color: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800',
        dot: 'bg-blue-500',
      };
    case 'under_review':
      return {
        label: 'Under Review',
        color: 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-950 dark:text-purple-300 dark:border-purple-800',
        dot: 'bg-purple-500',
      };
    case 'verified':
      return {
        label: 'Verified',
        color: 'bg-cyan-100 text-cyan-800 border-cyan-200 dark:bg-cyan-950 dark:text-cyan-300 dark:border-cyan-800',
        dot: 'bg-cyan-500',
      };
    case 'assigned':
      return {
        label: 'Worker Assigned',
        color: 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-300 dark:border-indigo-800',
        dot: 'bg-indigo-500',
      };
    case 'in_progress':
      return {
        label: 'In Progress',
        color: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800',
        dot: 'bg-amber-500',
      };
    case 'resolved':
      return {
        label: 'Resolved',
        color: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800',
        dot: 'bg-emerald-500',
      };
    case 'reopened':
      return {
        label: 'Reopened',
        color: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-950 dark:text-orange-300 dark:border-orange-800',
        dot: 'bg-orange-500',
      };
    case 'rejected':
      return {
        label: 'Rejected',
        color: 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-800',
        dot: 'bg-rose-500',
      };
    case 'closed':
      return {
        label: 'Closed',
        color: 'bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
        dot: 'bg-slate-500',
      };
    default:
      return {
        label: status,
        color: 'bg-gray-100 text-gray-800 border-gray-200',
        dot: 'bg-gray-500',
      };
  }
}

export function getSeverityBadgeConfig(severity: string) {
  switch (severity.toLowerCase()) {
    case 'critical':
      return {
        label: 'Critical',
        color: 'bg-red-50 text-red-700 border-red-300 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800',
        indicator: 'bg-red-600',
      };
    case 'high':
      return {
        label: 'High Priority',
        color: 'bg-orange-50 text-orange-700 border-orange-300 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800',
        indicator: 'bg-orange-500',
      };
    case 'medium':
      return {
        label: 'Medium',
        color: 'bg-yellow-50 text-yellow-700 border-yellow-300 dark:bg-yellow-950/60 dark:text-yellow-300 dark:border-yellow-800',
        indicator: 'bg-yellow-500',
      };
    case 'low':
      return {
        label: 'Low',
        color: 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
        indicator: 'bg-slate-400',
      };
    default:
      return {
        label: severity,
        color: 'bg-gray-100 text-gray-700 border-gray-300',
        indicator: 'bg-gray-400',
      };
  }
}

export function getCategoryInfo(categoryId: string) {
  const map: Record<string, { label: string; icon: string; color: string }> = {
    roads: { label: 'Roads & Potholes', icon: 'Car', color: 'text-amber-600' },
    streetlights: { label: 'Street Lights', icon: 'Lightbulb', color: 'text-yellow-600' },
    garbage: { label: 'Garbage & Waste', icon: 'Trash2', color: 'text-emerald-600' },
    drainage: { label: 'Drainage & Sewage', icon: 'Waves', color: 'text-cyan-600' },
    water_supply: { label: 'Water Supply', icon: 'Droplets', color: 'text-blue-600' },
    sanitation: { label: 'Sanitation & Toilets', icon: 'Sparkles', color: 'text-teal-600' },
    public_infrastructure: { label: 'Public Infrastructure', icon: 'Building2', color: 'text-purple-600' },
    other: { label: 'Other Civic Issues', icon: 'HelpCircle', color: 'text-slate-600' },
  };

  return map[categoryId.toLowerCase()] || { label: categoryId, icon: 'AlertCircle', color: 'text-slate-600' };
}
